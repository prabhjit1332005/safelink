import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { lessonData, quizData, phishingExamples, badgesData } from "@shared/lessonContent";
import { z } from "zod";

// Validation schemas for request bodies
const progressUpdateSchema = z.object({
  currentStep: z.number().int().min(0).optional(),
  isCompleted: z.boolean().optional(),
});

const quizAttemptSchema = z.object({
  quizId: z.string().min(1),
  userAnswer: z.string().min(1),
});

const phishingAttemptSchema = z.object({
  simulationId: z.string().min(1),
  userChoice: z.enum(['phishing', 'legitimate']),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Lesson routes
  app.get('/api/lessons', isAuthenticated, async (req, res) => {
    try {
      const lessons = await storage.getAllLessons();
      res.json(lessons);
    } catch (error) {
      console.error("Error fetching lessons:", error);
      res.status(500).json({ message: "Failed to fetch lessons" });
    }
  });

  app.get('/api/lessons/:id', isAuthenticated, async (req, res) => {
    try {
      const lesson = await storage.getLessonById(req.params.id);
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      res.json(lesson);
    } catch (error) {
      console.error("Error fetching lesson:", error);
      res.status(500).json({ message: "Failed to fetch lesson" });
    }
  });

  app.get('/api/lessons/recommended', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userProgressData = await storage.getUserProgress(userId);
      const allLessons = await storage.getAllLessons();

      // Find first incomplete lesson
      const completedLessonIds = userProgressData
        .filter((p) => p.isCompleted)
        .map((p) => p.lessonId);

      const recommended = allLessons.find((l) => !completedLessonIds.includes(l.id));

      res.json(recommended || allLessons[0] || null);
    } catch (error) {
      console.error("Error fetching recommended lesson:", error);
      res.status(500).json({ message: "Failed to fetch recommended lesson" });
    }
  });

  // Progress routes
  app.get('/api/progress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await storage.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  app.get('/api/progress/:lessonId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await storage.getUserProgressByLesson(userId, req.params.lessonId);
      res.json(progress || null);
    } catch (error) {
      console.error("Error fetching lesson progress:", error);
      res.status(500).json({ message: "Failed to fetch lesson progress" });
    }
  });

  app.post('/api/progress/:lessonId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const lessonId = req.params.lessonId;
      
      // Validate request body
      const validation = progressUpdateSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request data", errors: validation.error.errors });
      }
      
      const { currentStep, isCompleted } = validation.data;

      const lesson = await storage.getLessonById(lessonId);
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }

      const existing = await storage.getUserProgressByLesson(userId, lessonId);
      
      // Determine if this is the first completion
      const isFirstCompletion = isCompleted && (!existing || !existing.isCompleted);
      
      // Only award lesson XP on first completion
      let xpEarned = existing?.xpEarned || 0;
      if (isFirstCompletion) {
        xpEarned = lesson.xpReward;
        await storage.updateUserXP(userId, xpEarned);
        await storage.updateUserStreak(userId);
      }

      // Preserve existing values when fields are omitted
      const progressData = {
        userId,
        lessonId,
        currentStep: currentStep !== undefined ? currentStep : (existing?.currentStep || 0),
        isCompleted: isCompleted !== undefined ? isCompleted : (existing?.isCompleted || false),
        xpEarned,
      };

      const progress = await storage.createOrUpdateProgress(progressData);

      // Check for badge achievements (award bonus XP separately)
      const achievements: Array<{ title: string; description: string; xpGained: number; badgeName: string }> = [];
      let totalBonusXP = 0;
      
      if (isFirstCompletion) {
        const userProgress = await storage.getUserProgress(userId);
        const completedCount = userProgress.filter((p) => p.isCompleted).length;
        const allBadges = await storage.getAllBadges();
        const userBadges = await storage.getUserBadges(userId);

        // Award "First Steps" badge for first lesson
        if (completedCount === 1) {
          const firstStepsBadge = allBadges.find((b) => b.name === "First Steps");
          if (firstStepsBadge && !userBadges.find((b) => b.id === firstStepsBadge.id)) {
            await storage.awardBadge({
              userId,
              badgeId: firstStepsBadge.id,
            });
            const bonus = 50;
            await storage.updateUserXP(userId, bonus);
            totalBonusXP += bonus;
            achievements.push({
              title: "Badge Unlocked!",
              description: "First Steps - Complete your first lesson",
              xpGained: bonus,
              badgeName: "First Steps",
            });
          }
        }

        // Award "Knowledge Seeker" badge for 5 lessons
        if (completedCount === 5) {
          const knowledgeSeekerBadge = allBadges.find((b) => b.name === "Knowledge Seeker");
          if (knowledgeSeekerBadge && !userBadges.find((b) => b.id === knowledgeSeekerBadge.id)) {
            await storage.awardBadge({
              userId,
              badgeId: knowledgeSeekerBadge.id,
            });
            const bonus = 100;
            await storage.updateUserXP(userId, bonus);
            totalBonusXP += bonus;
            achievements.push({
              title: "Badge Unlocked!",
              description: "Knowledge Seeker - Complete 5 lessons",
              xpGained: bonus,
              badgeName: "Knowledge Seeker",
            });
          }
        }
      }

      res.json({ 
        ...progress, 
        achievements: achievements.length > 0 ? achievements : undefined,
        totalBonusXP: totalBonusXP > 0 ? totalBonusXP : undefined,
      });
    } catch (error) {
      console.error("Error updating progress:", error);
      res.status(500).json({ message: "Failed to update progress" });
    }
  });

  // Quiz routes
  app.get('/api/quizzes/:lessonId', isAuthenticated, async (req, res) => {
    try {
      const quizzes = await storage.getQuizzesByLessonId(req.params.lessonId);
      res.json(quizzes);
    } catch (error) {
      console.error("Error fetching quizzes:", error);
      res.status(500).json({ message: "Failed to fetch quizzes" });
    }
  });

  app.post('/api/quiz/attempt', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body
      const validation = quizAttemptSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request data", errors: validation.error.errors });
      }
      
      const { quizId, userAnswer } = validation.data;

      // Fetch the quiz to determine correctness server-side
      const quiz = await storage.getQuizById(quizId);
      if (!quiz) {
        return res.status(404).json({ message: "Quiz not found" });
      }

      // Server-side grading
      const isCorrect = userAnswer.trim().toLowerCase() === quiz.correctAnswer.trim().toLowerCase();
      const xpEarned = isCorrect ? quiz.xpReward : 0;

      const attempt = await storage.createQuizAttempt({
        userId,
        quizId,
        userAnswer,
        isCorrect,
        xpEarned,
      });

      if (isCorrect) {
        await storage.updateUserXP(userId, xpEarned);
        await storage.updateUserStreak(userId);
      }

      res.json({ ...attempt, xpEarned, isCorrect, explanation: quiz.explanation });
    } catch (error) {
      console.error("Error creating quiz attempt:", error);
      res.status(500).json({ message: "Failed to create quiz attempt" });
    }
  });

  // Badge routes
  app.get('/api/badges', isAuthenticated, async (req, res) => {
    try {
      const badges = await storage.getAllBadges();
      res.json(badges);
    } catch (error) {
      console.error("Error fetching badges:", error);
      res.status(500).json({ message: "Failed to fetch badges" });
    }
  });

  app.get('/api/badges/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const badges = await storage.getUserBadges(userId);
      res.json(badges);
    } catch (error) {
      console.error("Error fetching user badges:", error);
      res.status(500).json({ message: "Failed to fetch user badges" });
    }
  });

  app.get('/api/badges/recent', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const badges = await storage.getUserBadges(userId);
      res.json(badges.slice(0, 5));
    } catch (error) {
      console.error("Error fetching recent badges:", error);
      res.status(500).json({ message: "Failed to fetch recent badges" });
    }
  });

  // Phishing simulator routes
  app.get('/api/phishing/simulations', isAuthenticated, async (req, res) => {
    try {
      const simulations = await storage.getAllPhishingSimulations();
      res.json(simulations);
    } catch (error) {
      console.error("Error fetching phishing simulations:", error);
      res.status(500).json({ message: "Failed to fetch phishing simulations" });
    }
  });

  app.post('/api/phishing/attempt', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body
      const validation = phishingAttemptSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request data", errors: validation.error.errors });
      }
      
      const { simulationId, userChoice } = validation.data;

      // Fetch the simulation to determine correctness server-side
      const simulation = await storage.getPhishingSimulationById(simulationId);
      if (!simulation) {
        return res.status(404).json({ message: "Phishing simulation not found" });
      }

      // Server-side grading: userChoice should be 'phishing' or 'legitimate'
      const isCorrect = 
        (userChoice === 'phishing' && simulation.isPhishing) ||
        (userChoice === 'legitimate' && !simulation.isPhishing);
      
      const xpEarned = isCorrect ? 15 : 0;

      const attempt = await storage.createPhishingAttempt({
        userId,
        simulationId,
        userChoice,
        isCorrect,
        xpEarned,
      });

      if (isCorrect) {
        await storage.updateUserXP(userId, xpEarned);
        await storage.updateUserStreak(userId);
      }

      res.json({ 
        ...attempt, 
        xpEarned, 
        isCorrect, 
        explanation: simulation.explanation,
        redFlags: simulation.redFlags 
      });
    } catch (error) {
      console.error("Error creating phishing attempt:", error);
      res.status(500).json({ message: "Failed to create phishing attempt" });
    }
  });

  // Leaderboard
  app.get('/api/leaderboard', isAuthenticated, async (req, res) => {
    try {
      const leaderboard = await storage.getLeaderboard(100);
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Stats routes
  app.get('/api/stats/dashboard', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userProgress = await storage.getUserProgress(userId);
      const quizAttempts = await storage.getUserQuizAttempts(userId);
      const userBadges = await storage.getUserBadges(userId);
      const allLessons = await storage.getAllLessons();
      const allBadges = await storage.getAllBadges();

      const completedLessons = userProgress.filter((p) => p.isCompleted).length;
      const correctQuizzes = quizAttempts.filter((a) => a.isCorrect).length;
      const quizAccuracy = quizAttempts.length > 0
        ? Math.round((correctQuizzes / quizAttempts.length) * 100)
        : 0;

      res.json({
        lessonsCompleted: completedLessons,
        totalLessons: allLessons.length,
        quizAccuracy,
        totalQuizzes: quizAttempts.length,
        badgesEarned: userBadges.length,
        totalBadges: allBadges.length,
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  app.get('/api/stats/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userProgress = await storage.getUserProgress(userId);
      const quizAttempts = await storage.getUserQuizAttempts(userId);
      const allLessons = await storage.getAllLessons();

      const completedLessons = userProgress.filter((p) => p.isCompleted).length;
      const correctQuizzes = quizAttempts.filter((a) => a.isCorrect).length;
      const quizAccuracy = quizAttempts.length > 0
        ? Math.round((correctQuizzes / quizAttempts.length) * 100)
        : 0;

      res.json({
        lessonsCompleted: completedLessons,
        totalLessons: allLessons.length,
        quizAccuracy,
        totalQuizzes: quizAttempts.length,
      });
    } catch (error) {
      console.error("Error fetching profile stats:", error);
      res.status(500).json({ message: "Failed to fetch profile stats" });
    }
  });

  // Admin routes
  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  app.get('/api/admin/users/recent', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const users = await storage.getAllUsers();
      res.json(users.slice(0, 10));
    } catch (error) {
      console.error("Error fetching recent users:", error);
      res.status(500).json({ message: "Failed to fetch recent users" });
    }
  });

  // Seed data endpoint (for initial setup)
  app.post('/api/seed', async (req, res) => {
    try {
      // Map from content IDs to actual database IDs
      const lessonIdMap = new Map<string, string>();

      // Seed lessons
      const allLessons = await storage.getAllLessons();
      if (allLessons.length === 0) {
        for (const lessonContent of lessonData) {
          const createdLesson = await storage.createLesson({
            title: lessonContent.title,
            description: lessonContent.description,
            category: lessonContent.category as any,
            durationMinutes: lessonContent.durationMinutes,
            xpReward: lessonContent.xpReward,
            orderIndex: lessonContent.orderIndex,
            isPublished: lessonContent.isPublished,
            prerequisiteId: lessonContent.prerequisiteId,
            content: lessonContent.content as any,
          });
          lessonIdMap.set(lessonContent.id, createdLesson.id);
        }
      } else {
        // Map existing lessons by order index
        for (let i = 0; i < Math.min(lessonData.length, allLessons.length); i++) {
          lessonIdMap.set(lessonData[i].id, allLessons[i].id);
        }
      }

      // Seed quizzes with mapped lesson IDs
      // Check if any quizzes exist at all
      const existingLessonIds = Array.from(lessonIdMap.values());
      let hasAnyQuizzes = false;
      for (const lessonId of existingLessonIds) {
        const quizzes = await storage.getQuizzesByLessonId(lessonId);
        if (quizzes.length > 0) {
          hasAnyQuizzes = true;
          break;
        }
      }

      if (!hasAnyQuizzes && existingLessonIds.length > 0) {
        console.log('Seeding quizzes. Lesson ID map:', Object.fromEntries(lessonIdMap));
        for (const quizContent of quizData) {
          const actualLessonId = lessonIdMap.get(quizContent.lessonId);
          console.log(`Quiz for ${quizContent.lessonId} -> ${actualLessonId}`);
          if (actualLessonId) {
            await storage.createQuiz({
              lessonId: actualLessonId,
              question: quizContent.question,
              type: quizContent.type as any,
              options: quizContent.options as any,
              correctAnswer: quizContent.correctAnswer,
              explanation: quizContent.explanation,
              xpReward: quizContent.xpReward,
              orderIndex: quizContent.orderIndex,
            });
          } else {
            console.log(`No lesson ID mapping found for: ${quizContent.lessonId}`);
          }
        }
      }

      // Seed phishing simulations
      const existingSimulations = await storage.getAllPhishingSimulations();
      if (existingSimulations.length === 0) {
        for (const example of phishingExamples) {
          await storage.createPhishingSimulation({
            subject: example.subject,
            sender: example.sender,
            senderEmail: example.senderEmail,
            body: example.body,
            isPhishing: example.isPhishing,
            redFlags: example.redFlags as any,
            explanation: example.explanation,
            difficulty: example.difficulty,
          });
        }
      }

      // Seed badges
      const existingBadges = await storage.getAllBadges();
      if (existingBadges.length === 0) {
        for (const badge of badgesData) {
          await storage.createBadge({
            name: badge.name,
            description: badge.description,
            type: badge.type as any,
            iconName: badge.iconName,
            requirement: badge.requirement as any,
          });
        }
      }

      res.json({ message: "Database seeded successfully" });
    } catch (error) {
      console.error("Error seeding database:", error);
      res.status(500).json({ message: "Failed to seed database" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
