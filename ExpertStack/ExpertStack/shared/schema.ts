import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  integer,
  text,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  xp: integer("xp").notNull().default(0),
  level: integer("level").notNull().default(1),
  streak: integer("streak").notNull().default(0),
  lastActivityDate: timestamp("last_activity_date"),
  isAdmin: boolean("is_admin").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Lesson category enum
export const lessonCategoryEnum = pgEnum('lesson_category', [
  'password_hygiene',
  'phishing_awareness',
  'social_engineering',
  'device_security',
  'privacy',
  'two_factor_auth',
  'safe_browsing',
  'data_protection',
]);

// Lessons table
export const lessons = pgTable("lessons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: lessonCategoryEnum("category").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  xpReward: integer("xp_reward").notNull().default(100),
  orderIndex: integer("order_index").notNull(),
  isPublished: boolean("is_published").notNull().default(true),
  prerequisiteId: varchar("prerequisite_id"),
  content: jsonb("content").notNull(), // Story content with scenarios
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertLessonSchema = createInsertSchema(lessons).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type Lesson = typeof lessons.$inferSelect;

// Question type enum
export const questionTypeEnum = pgEnum('question_type', [
  'multiple_choice',
  'true_false',
  'drag_drop',
  'scenario',
  'hotspot',
]);

// Quizzes table
export const quizzes = pgTable("quizzes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  lessonId: varchar("lesson_id").notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  question: text("question").notNull(),
  type: questionTypeEnum("type").notNull(),
  options: jsonb("options").notNull(), // Array of answer options
  correctAnswer: text("correct_answer").notNull(),
  explanation: text("explanation").notNull(),
  xpReward: integer("xp_reward").notNull().default(10),
  orderIndex: integer("order_index").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertQuizSchema = createInsertSchema(quizzes).omit({
  id: true,
  createdAt: true,
});

export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type Quiz = typeof quizzes.$inferSelect;

// User lesson progress table
export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  lessonId: varchar("lesson_id").notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  isCompleted: boolean("is_completed").notNull().default(false),
  currentStep: integer("current_step").notNull().default(0),
  completedAt: timestamp("completed_at"),
  xpEarned: integer("xp_earned").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_user_progress_user").on(table.userId),
  index("idx_user_progress_lesson").on(table.lessonId),
]);

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type UserProgress = typeof userProgress.$inferSelect;

// Quiz attempts table
export const quizAttempts = pgTable("quiz_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  quizId: varchar("quiz_id").notNull().references(() => quizzes.id, { onDelete: 'cascade' }),
  userAnswer: text("user_answer").notNull(),
  isCorrect: boolean("is_correct").notNull(),
  xpEarned: integer("xp_earned").notNull().default(0),
  attemptedAt: timestamp("attempted_at").defaultNow(),
}, (table) => [
  index("idx_quiz_attempts_user").on(table.userId),
  index("idx_quiz_attempts_quiz").on(table.quizId),
]);

export const insertQuizAttemptSchema = createInsertSchema(quizAttempts).omit({
  id: true,
  attemptedAt: true,
});

export type InsertQuizAttempt = z.infer<typeof insertQuizAttemptSchema>;
export type QuizAttempt = typeof quizAttempts.$inferSelect;

// Badge type enum
export const badgeTypeEnum = pgEnum('badge_type', [
  'lesson_completion',
  'perfect_score',
  'streak',
  'milestone',
  'special',
]);

// Badges table
export const badges = pgTable("badges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  type: badgeTypeEnum("type").notNull(),
  iconName: text("icon_name").notNull(),
  requirement: jsonb("requirement").notNull(), // Criteria to unlock
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBadgeSchema = createInsertSchema(badges).omit({
  id: true,
  createdAt: true,
});

export type InsertBadge = z.infer<typeof insertBadgeSchema>;
export type Badge = typeof badges.$inferSelect;

// User badges table
export const userBadges = pgTable("user_badges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  badgeId: varchar("badge_id").notNull().references(() => badges.id, { onDelete: 'cascade' }),
  earnedAt: timestamp("earned_at").defaultNow(),
}, (table) => [
  index("idx_user_badges_user").on(table.userId),
]);

export const insertUserBadgeSchema = createInsertSchema(userBadges).omit({
  id: true,
  earnedAt: true,
});

export type InsertUserBadge = z.infer<typeof insertUserBadgeSchema>;
export type UserBadge = typeof userBadges.$inferSelect;

// Phishing simulations table
export const phishingSimulations = pgTable("phishing_simulations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subject: text("subject").notNull(),
  sender: text("sender").notNull(),
  senderEmail: text("sender_email").notNull(),
  body: text("body").notNull(),
  isPhishing: boolean("is_phishing").notNull(),
  redFlags: jsonb("red_flags").notNull(), // Array of warning signs
  explanation: text("explanation").notNull(),
  difficulty: integer("difficulty").notNull().default(1), // 1-3
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPhishingSimulationSchema = createInsertSchema(phishingSimulations).omit({
  id: true,
  createdAt: true,
});

export type InsertPhishingSimulation = z.infer<typeof insertPhishingSimulationSchema>;
export type PhishingSimulation = typeof phishingSimulations.$inferSelect;

// Phishing attempts table
export const phishingAttempts = pgTable("phishing_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  simulationId: varchar("simulation_id").notNull().references(() => phishingSimulations.id, { onDelete: 'cascade' }),
  userChoice: text("user_choice").notNull(), // "safe", "phishing", "unsure"
  isCorrect: boolean("is_correct").notNull(),
  xpEarned: integer("xp_earned").notNull().default(0),
  attemptedAt: timestamp("attempted_at").defaultNow(),
}, (table) => [
  index("idx_phishing_attempts_user").on(table.userId),
]);

export const insertPhishingAttemptSchema = createInsertSchema(phishingAttempts).omit({
  id: true,
  attemptedAt: true,
});

export type InsertPhishingAttempt = z.infer<typeof insertPhishingAttemptSchema>;
export type PhishingAttempt = typeof phishingAttempts.$inferSelect;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  progress: many(userProgress),
  quizAttempts: many(quizAttempts),
  badges: many(userBadges),
  phishingAttempts: many(phishingAttempts),
}));

export const lessonsRelations = relations(lessons, ({ many }) => ({
  quizzes: many(quizzes),
  progress: many(userProgress),
}));

export const quizzesRelations = relations(quizzes, ({ one, many }) => ({
  lesson: one(lessons, {
    fields: [quizzes.lessonId],
    references: [lessons.id],
  }),
  attempts: many(quizAttempts),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
  lesson: one(lessons, {
    fields: [userProgress.lessonId],
    references: [lessons.id],
  }),
}));

export const badgesRelations = relations(badges, ({ many }) => ({
  userBadges: many(userBadges),
}));

export const userBadgesRelations = relations(userBadges, ({ one }) => ({
  user: one(users, {
    fields: [userBadges.userId],
    references: [users.id],
  }),
  badge: one(badges, {
    fields: [userBadges.badgeId],
    references: [badges.id],
  }),
}));
