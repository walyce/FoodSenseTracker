import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User table - updated for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const foodEntries = pgTable("food_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  description: text("description").notNull(),
  photoUrl: text("photo_url"),
  feeling: text("feeling").notNull(), // "good", "neutral", "bad"
  mealType: text("meal_type"), // "breakfast", "lunch", "dinner", "snack"
  timestamp: timestamp("timestamp").defaultNow(),
});

export const symptoms = pgTable("symptoms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  severity: integer("severity").notNull(), // 1-5 scale
  notes: text("notes"),
  timestamp: timestamp("timestamp").defaultNow(),
  relatedFoodEntryId: varchar("related_food_entry_id"), // optional link to food entry
});

export const userSettings = pgTable("user_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  mealReminders: boolean("meal_reminders").default(true),
  symptomCheckins: boolean("symptom_checkins").default(false),
  insightsUpdates: boolean("insights_updates").default(true),
  anonymousAnalytics: boolean("anonymous_analytics").default(true),
  voiceToText: boolean("voice_to_text").default(false),
});

// Health profile for onboarding - captures user's known allergies and health context
export const healthProfiles = pgTable("health_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  knownAllergies: text("known_allergies").array(), // Array of allergen names
  customAllergies: text("custom_allergies"), // Free-text for "Other" allergies
  healthHistory: text("health_history"), // Diagnosed conditions, unexplained symptoms
  trackingGoals: text("tracking_goals").array(), // ["identifying_triggers", "advocating_with_doctor"]
  hasCompletedOnboarding: boolean("has_completed_onboarding").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const upsertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const insertFoodEntrySchema = createInsertSchema(foodEntries).pick({
  description: true,
  photoUrl: true,
  feeling: true,
  mealType: true,
  timestamp: true,
}).extend({
  feeling: z.enum(["good", "neutral", "bad"]),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]).optional(),
  timestamp: z.string().datetime().optional(),
});

export const insertSymptomSchema = createInsertSchema(symptoms).pick({
  name: true,
  severity: true,
  notes: true,
  relatedFoodEntryId: true,
}).extend({
  severity: z.number().min(1).max(5),
});

export const insertUserSettingsSchema = createInsertSchema(userSettings).pick({
  mealReminders: true,
  symptomCheckins: true,
  insightsUpdates: true,
  anonymousAnalytics: true,
  voiceToText: true,
});

export const insertHealthProfileSchema = createInsertSchema(healthProfiles).pick({
  knownAllergies: true,
  customAllergies: true,
  healthHistory: true,
  trackingGoals: true,
  hasCompletedOnboarding: true,
}).extend({
  knownAllergies: z.array(z.string()).optional(),
  customAllergies: z.string().optional(),
  healthHistory: z.string().optional(),
  trackingGoals: z.array(z.string()).optional(),
  hasCompletedOnboarding: z.boolean().optional(),
});

export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertFoodEntry = z.infer<typeof insertFoodEntrySchema>;
export type FoodEntry = typeof foodEntries.$inferSelect;
export type InsertSymptom = z.infer<typeof insertSymptomSchema>;
export type Symptom = typeof symptoms.$inferSelect;
export type InsertUserSettings = z.infer<typeof insertUserSettingsSchema>;
export type UserSettings = typeof userSettings.$inferSelect;
export type InsertHealthProfile = z.infer<typeof insertHealthProfileSchema>;
export type HealthProfile = typeof healthProfiles.$inferSelect;
