import {
  users,
  lessons,
  quizzes,
  userProgress,
  quizAttempts,
  badges,
  userBadges,
  phishingSimulations,
  phishingAttempts,
  type User,
  type UpsertUser,
  type Lesson,
  type InsertLesson,
  type Quiz,
  type InsertQuiz,
  type UserProgress,
  type InsertUserProgress,
  type QuizAttempt,
  type InsertQuizAttempt,
  type Badge,
  type InsertBadge,
  type UserBadge,
  type InsertUserBadge,
  type PhishingSimulation,
  type InsertPhishingSimulation,
  type PhishingAttempt,
  type InsertPhishingAttempt,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserXP(userId: string, xpGained: number): Promise<User>;
  updateUserStreak(userId: string): Promise<User>;

  // Lesson operations
  getAllLessons(): Promise<Lesson[]>;
  getLessonById(id: string): Promise<Lesson | undefined>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;

  // Quiz operations
  getQuizById(id: string): Promise<Quiz | undefined>;
  getQuizzesByLessonId(lessonId: string): Promise<Quiz[]>;
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;

  // User progress operations
  getUserProgress(userId: string): Promise<UserProgress[]>;
  getUserProgressByLesson(userId: string, lessonId: string): Promise<UserProgress | undefined>;
  createOrUpdateProgress(progress: InsertUserProgress): Promise<UserProgress>;

  // Quiz attempt operations
  createQuizAttempt(attempt: InsertQuizAttempt): Promise<QuizAttempt>;
  getUserQuizAttempts(userId: string): Promise<QuizAttempt[]>;

  // Badge operations
  getAllBadges(): Promise<Badge[]>;
  createBadge(badge: InsertBadge): Promise<Badge>;
  getUserBadges(userId: string): Promise<Badge[]>;
  awardBadge(userBadge: InsertUserBadge): Promise<UserBadge>;

  // Phishing simulation operations
  getPhishingSimulationById(id: string): Promise<PhishingSimulation | undefined>;
  getAllPhishingSimulations(): Promise<PhishingSimulation[]>;
  createPhishingSimulation(simulation: InsertPhishingSimulation): Promise<PhishingSimulation>;
  createPhishingAttempt(attempt: InsertPhishingAttempt): Promise<PhishingAttempt>;
  getUserPhishingAttempts(userId: string): Promise<PhishingAttempt[]>;

  // Leaderboard
  getLeaderboard(limit?: number): Promise<User[]>;

  // Admin stats
  getAdminStats(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUserXP(userId: string, xpGained: number): Promise<User> {
    const user = await this.getUser(userId);
    if (!user) throw new Error("User not found");

    const newXP = user.xp + xpGained;
    const newLevel = Math.floor(newXP / 100) + 1;

    const [updatedUser] = await db
      .update(users)
      .set({
        xp: newXP,
        level: newLevel,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    return updatedUser;
  }

  async updateUserStreak(userId: string): Promise<User> {
    const user = await this.getUser(userId);
    if (!user) throw new Error("User not found");

    const now = new Date();
    const lastActivity = user.lastActivityDate ? new Date(user.lastActivityDate) : null;
    
    let newStreak = user.streak;
    if (!lastActivity) {
      newStreak = 1;
    } else {
      const daysDiff = Math.floor((now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
      if (daysDiff === 0) {
        // Same day, no change
      } else if (daysDiff === 1) {
        newStreak = user.streak + 1;
      } else {
        newStreak = 1; // Reset streak
      }
    }

    const [updatedUser] = await db
      .update(users)
      .set({
        streak: newStreak,
        lastActivityDate: now,
        updatedAt: now,
      })
      .where(eq(users.id, userId))
      .returning();

    return updatedUser;
  }

  // Lesson operations
  async getAllLessons(): Promise<Lesson[]> {
    return await db.select().from(lessons).where(eq(lessons.isPublished, true)).orderBy(lessons.orderIndex);
  }

  async getLessonById(id: string): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson;
  }

  async createLesson(lessonData: InsertLesson): Promise<Lesson> {
    const [lesson] = await db.insert(lessons).values(lessonData).returning();
    return lesson;
  }

  // Quiz operations
  async getQuizById(id: string): Promise<Quiz | undefined> {
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, id));
    return quiz;
  }

  async getQuizzesByLessonId(lessonId: string): Promise<Quiz[]> {
    return await db.select().from(quizzes).where(eq(quizzes.lessonId, lessonId)).orderBy(quizzes.orderIndex);
  }

  async createQuiz(quizData: InsertQuiz): Promise<Quiz> {
    const [quiz] = await db.insert(quizzes).values(quizData).returning();
    return quiz;
  }

  // User progress operations
  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  }

  async getUserProgressByLesson(userId: string, lessonId: string): Promise<UserProgress | undefined> {
    const [progress] = await db
      .select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.lessonId, lessonId)));
    return progress;
  }

  async createOrUpdateProgress(progressData: InsertUserProgress): Promise<UserProgress> {
    const existing = await this.getUserProgressByLesson(progressData.userId, progressData.lessonId);

    if (existing) {
      const [updated] = await db
        .update(userProgress)
        .set({
          ...progressData,
          completedAt: progressData.isCompleted ? new Date() : existing.completedAt,
          updatedAt: new Date(),
        })
        .where(and(
          eq(userProgress.userId, progressData.userId),
          eq(userProgress.lessonId, progressData.lessonId)
        ))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(userProgress).values(progressData).returning();
      return created;
    }
  }

  // Quiz attempt operations
  async createQuizAttempt(attemptData: InsertQuizAttempt): Promise<QuizAttempt> {
    const [attempt] = await db.insert(quizAttempts).values(attemptData).returning();
    return attempt;
  }

  async getUserQuizAttempts(userId: string): Promise<QuizAttempt[]> {
    return await db.select().from(quizAttempts).where(eq(quizAttempts.userId, userId));
  }

  // Badge operations
  async getAllBadges(): Promise<Badge[]> {
    return await db.select().from(badges);
  }

  async createBadge(badgeData: InsertBadge): Promise<Badge> {
    const [badge] = await db.insert(badges).values(badgeData).returning();
    return badge;
  }

  async getUserBadges(userId: string): Promise<Badge[]> {
    const userBadgeRecords = await db
      .select()
      .from(userBadges)
      .where(eq(userBadges.userId, userId));

    const badgeIds = userBadgeRecords.map((ub) => ub.badgeId);
    if (badgeIds.length === 0) return [];

    const badgeRecords = await db.select().from(badges);
    return badgeRecords.filter((b) => badgeIds.includes(b.id));
  }

  async awardBadge(userBadgeData: InsertUserBadge): Promise<UserBadge> {
    const [userBadge] = await db.insert(userBadges).values(userBadgeData).returning();
    return userBadge;
  }

  // Phishing simulation operations
  async getPhishingSimulationById(id: string): Promise<PhishingSimulation | undefined> {
    const [simulation] = await db.select().from(phishingSimulations).where(eq(phishingSimulations.id, id));
    return simulation;
  }

  async getAllPhishingSimulations(): Promise<PhishingSimulation[]> {
    return await db.select().from(phishingSimulations);
  }

  async createPhishingSimulation(simulationData: InsertPhishingSimulation): Promise<PhishingSimulation> {
    const [simulation] = await db.insert(phishingSimulations).values(simulationData).returning();
    return simulation;
  }

  async createPhishingAttempt(attemptData: InsertPhishingAttempt): Promise<PhishingAttempt> {
    const [attempt] = await db.insert(phishingAttempts).values(attemptData).returning();
    return attempt;
  }

  async getUserPhishingAttempts(userId: string): Promise<PhishingAttempt[]> {
    return await db.select().from(phishingAttempts).where(eq(phishingAttempts.userId, userId));
  }

  // Leaderboard
  async getLeaderboard(limit: number = 100): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.xp)).limit(limit);
  }

  // Admin stats
  async getAdminStats(): Promise<any> {
    const totalUsers = await db.select({ count: sql<number>`count(*)` }).from(users);
    const totalLessonsCompleted = await db
      .select({ count: sql<number>`count(*)` })
      .from(userProgress)
      .where(eq(userProgress.isCompleted, true));

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const activeUsers = await db
      .select({ count: sql<number>`count(distinct ${userProgress.userId})` })
      .from(userProgress)
      .where(sql`${userProgress.updatedAt} >= ${weekAgo}`);

    return {
      totalUsers: Number(totalUsers[0]?.count || 0),
      totalLessonsCompleted: Number(totalLessonsCompleted[0]?.count || 0),
      activeUsers: Number(activeUsers[0]?.count || 0),
      avgCompletionRate: 0, // Will calculate properly later
      newUsersThisWeek: 0,
    };
  }
}

export const storage = new DatabaseStorage();
