import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { eq } from 'drizzle-orm';
import { users, foodEntries, symptoms, userSettings } from '@shared/schema';
import type { User, FoodEntry, Symptom, UserSettings, InsertUser, InsertFoodEntry, InsertSymptom, InsertUserSettings } from '@shared/schema';
import type { IStorage } from './storage';

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // Food entry operations
  async getFoodEntries(userId: string): Promise<FoodEntry[]> {
    const result = await db.select().from(foodEntries)
      .where(eq(foodEntries.userId, userId))
      .orderBy(foodEntries.timestamp);
    return result.reverse(); // Most recent first
  }

  async getFoodEntry(id: string): Promise<FoodEntry | undefined> {
    const result = await db.select().from(foodEntries).where(eq(foodEntries.id, id)).limit(1);
    return result[0];
  }

  async createFoodEntry(userId: string, entry: InsertFoodEntry): Promise<FoodEntry> {
    const result = await db.insert(foodEntries).values({
      ...entry,
      userId: userId,
    }).returning();
    return result[0];
  }

  async deleteFoodEntry(id: string): Promise<boolean> {
    const result = await db.delete(foodEntries).where(eq(foodEntries.id, id));
    return result.rowCount > 0;
  }

  // Symptom operations
  async getSymptoms(userId: string): Promise<Symptom[]> {
    const result = await db.select().from(symptoms)
      .where(eq(symptoms.userId, userId))
      .orderBy(symptoms.timestamp);
    return result.reverse(); // Most recent first
  }

  async getSymptom(id: string): Promise<Symptom | undefined> {
    const result = await db.select().from(symptoms).where(eq(symptoms.id, id)).limit(1);
    return result[0];
  }

  async createSymptom(userId: string, symptom: InsertSymptom): Promise<Symptom> {
    const result = await db.insert(symptoms).values({
      ...symptom,
      userId: userId,
    }).returning();
    return result[0];
  }

  async deleteSymptom(id: string): Promise<boolean> {
    const result = await db.delete(symptoms).where(eq(symptoms.id, id));
    return result.rowCount > 0;
  }

  // User settings operations
  async getUserSettings(userId: string): Promise<UserSettings | undefined> {
    const result = await db.select().from(userSettings).where(eq(userSettings.userId, userId)).limit(1);
    return result[0];
  }

  async updateUserSettings(userId: string, settingsUpdate: Partial<InsertUserSettings>): Promise<UserSettings> {
    // Check if settings exist
    const existing = await this.getUserSettings(userId);
    
    if (existing) {
      // Update existing settings
      const result = await db.update(userSettings)
        .set(settingsUpdate)
        .where(eq(userSettings.userId, userId))
        .returning();
      return result[0];
    } else {
      // Create new settings
      const result = await db.insert(userSettings).values({
        ...settingsUpdate,
        userId,
      }).returning();
      return result[0];
    }
  }

  // Initialize with default user and settings
  async initializeDefaultData(): Promise<void> {
    // Check if default user already exists
    const existingUser = await this.getUser("default-user");
    if (existingUser) {
      return; // Already initialized
    }

    // Create default user
    const defaultUser = {
      id: "default-user",
      username: "sarah_johnson",
      email: "sarah@email.com",
      name: "Sarah Johnson",
      profileImage: "https://pixabay.com/get/gc68544acb7d4a544f319c1e7f7eeb57edd383a87a766e5cfa10b56758d8e5b8f692e451410feafb2e02e5b10344e6c75fb464266f77775a531891746c0b9db96_1280.jpg",
    };

    await db.insert(users).values(defaultUser);

    // Create default settings
    const defaultSettings = {
      userId: "default-user",
      mealReminders: true,
      symptomCheckins: false,
      insightsUpdates: true,
      anonymousAnalytics: true,
      voiceToText: false,
    };

    await db.insert(userSettings).values(defaultSettings);
  }
}