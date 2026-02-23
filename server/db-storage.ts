import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { eq } from 'drizzle-orm';
import { users, foodEntries, symptoms, userSettings, healthProfiles } from '@shared/schema';
import type { User, FoodEntry, Symptom, UserSettings, HealthProfile, UpsertUser, InsertFoodEntry, InsertSymptom, InsertUserSettings, InsertHealthProfile } from '@shared/schema';
import type { IStorage } from './storage';

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

export class DatabaseStorage implements IStorage {
  // User operations (for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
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
      description: entry.description,
      feeling: entry.feeling,
      photoUrl: entry.photoUrl || null,
      mealType: entry.mealType || null,
      timestamp: entry.timestamp ? new Date(entry.timestamp) : new Date(),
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

  // Health profile operations
  async getHealthProfile(userId: string): Promise<HealthProfile | undefined> {
    const result = await db.select().from(healthProfiles).where(eq(healthProfiles.userId, userId)).limit(1);
    return result[0];
  }

  async createHealthProfile(userId: string, profile: InsertHealthProfile): Promise<HealthProfile> {
    const insertValues = {
      userId,
      knownAllergies: profile.knownAllergies || null,
      customAllergies: profile.customAllergies || null,
      healthHistory: profile.healthHistory || null,
      trackingGoals: profile.trackingGoals || null,
      hasCompletedOnboarding: profile.hasCompletedOnboarding ?? false,
    };
    const result = await db.insert(healthProfiles).values(insertValues)
      .onConflictDoUpdate({
        target: healthProfiles.userId,
        set: {
          knownAllergies: insertValues.knownAllergies,
          customAllergies: insertValues.customAllergies,
          healthHistory: insertValues.healthHistory,
          trackingGoals: insertValues.trackingGoals,
          hasCompletedOnboarding: insertValues.hasCompletedOnboarding,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  }

  async updateHealthProfile(userId: string, profile: Partial<InsertHealthProfile>): Promise<HealthProfile> {
    const existing = await this.getHealthProfile(userId);

    if (existing) {
      const setFields: Record<string, any> = { updatedAt: new Date() };
      if (profile.knownAllergies !== undefined) setFields.knownAllergies = profile.knownAllergies;
      if (profile.customAllergies !== undefined) setFields.customAllergies = profile.customAllergies;
      if (profile.healthHistory !== undefined) setFields.healthHistory = profile.healthHistory;
      if (profile.trackingGoals !== undefined) setFields.trackingGoals = profile.trackingGoals;
      if (profile.hasCompletedOnboarding !== undefined) setFields.hasCompletedOnboarding = profile.hasCompletedOnboarding;

      const result = await db.update(healthProfiles)
        .set(setFields)
        .where(eq(healthProfiles.userId, userId))
        .returning();
      return result[0];
    } else {
      return this.createHealthProfile(userId, profile as InsertHealthProfile);
    }
  }

  // No longer need to initialize default data with auth
  async initializeDefaultData(): Promise<void> {
    // Users will be created via Replit Auth
    return;
  }
}