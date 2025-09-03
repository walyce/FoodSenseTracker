import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  profileImage: text("profile_image"),
  createdAt: timestamp("created_at").defaultNow(),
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

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  name: true,
  profileImage: true,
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

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertFoodEntry = z.infer<typeof insertFoodEntrySchema>;
export type FoodEntry = typeof foodEntries.$inferSelect;
export type InsertSymptom = z.infer<typeof insertSymptomSchema>;
export type Symptom = typeof symptoms.$inferSelect;
export type InsertUserSettings = z.infer<typeof insertUserSettingsSchema>;
export type UserSettings = typeof userSettings.$inferSelect;
