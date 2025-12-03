import { 
  type User, 
  type UpsertUser, 
  type FoodEntry, 
  type InsertFoodEntry,
  type Symptom,
  type InsertSymptom,
  type UserSettings,
  type InsertUserSettings,
  type HealthProfile,
  type InsertHealthProfile
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations (for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Food entry operations
  getFoodEntries(userId: string): Promise<FoodEntry[]>;
  getFoodEntry(id: string): Promise<FoodEntry | undefined>;
  createFoodEntry(userId: string, entry: InsertFoodEntry): Promise<FoodEntry>;
  deleteFoodEntry(id: string): Promise<boolean>;
  
  // Symptom operations
  getSymptoms(userId: string): Promise<Symptom[]>;
  getSymptom(id: string): Promise<Symptom | undefined>;
  createSymptom(userId: string, symptom: InsertSymptom): Promise<Symptom>;
  deleteSymptom(id: string): Promise<boolean>;
  
  // User settings operations
  getUserSettings(userId: string): Promise<UserSettings | undefined>;
  updateUserSettings(userId: string, settings: Partial<InsertUserSettings>): Promise<UserSettings>;
  
  // Health profile operations
  getHealthProfile(userId: string): Promise<HealthProfile | undefined>;
  createHealthProfile(userId: string, profile: InsertHealthProfile): Promise<HealthProfile>;
  updateHealthProfile(userId: string, profile: Partial<InsertHealthProfile>): Promise<HealthProfile>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private foodEntries: Map<string, FoodEntry>;
  private symptoms: Map<string, Symptom>;
  private userSettings: Map<string, UserSettings>;
  private healthProfiles: Map<string, HealthProfile>;

  constructor() {
    this.users = new Map();
    this.foodEntries = new Map();
    this.symptoms = new Map();
    this.userSettings = new Map();
    this.healthProfiles = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existing = userData.id ? this.users.get(userData.id) : undefined;
    const user: User = {
      id: userData.id || randomUUID(),
      email: userData.email || null,
      firstName: userData.firstName || null,
      lastName: userData.lastName || null,
      profileImageUrl: userData.profileImageUrl || null,
      createdAt: existing?.createdAt || new Date(),
      updatedAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  async getFoodEntries(userId: string): Promise<FoodEntry[]> {
    return Array.from(this.foodEntries.values())
      .filter(entry => entry.userId === userId)
      .sort((a, b) => new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime());
  }

  async getFoodEntry(id: string): Promise<FoodEntry | undefined> {
    return this.foodEntries.get(id);
  }

  async createFoodEntry(userId: string, insertEntry: InsertFoodEntry): Promise<FoodEntry> {
    const id = randomUUID();
    const entry: FoodEntry = {
      ...insertEntry,
      id,
      userId,
      photoUrl: insertEntry.photoUrl || null,
      mealType: insertEntry.mealType || null,
      timestamp: insertEntry.timestamp ? new Date(insertEntry.timestamp) : new Date(),
    };
    this.foodEntries.set(id, entry);
    return entry;
  }

  async deleteFoodEntry(id: string): Promise<boolean> {
    return this.foodEntries.delete(id);
  }

  async getSymptoms(userId: string): Promise<Symptom[]> {
    return Array.from(this.symptoms.values())
      .filter(symptom => symptom.userId === userId)
      .sort((a, b) => new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime());
  }

  async getSymptom(id: string): Promise<Symptom | undefined> {
    return this.symptoms.get(id);
  }

  async createSymptom(userId: string, insertSymptom: InsertSymptom): Promise<Symptom> {
    const id = randomUUID();
    const symptom: Symptom = {
      ...insertSymptom,
      id,
      userId,
      notes: insertSymptom.notes || null,
      relatedFoodEntryId: insertSymptom.relatedFoodEntryId || null,
      timestamp: new Date(),
    };
    this.symptoms.set(id, symptom);
    return symptom;
  }

  async deleteSymptom(id: string): Promise<boolean> {
    return this.symptoms.delete(id);
  }

  async getUserSettings(userId: string): Promise<UserSettings | undefined> {
    return this.userSettings.get(userId);
  }

  async updateUserSettings(userId: string, settings: Partial<InsertUserSettings>): Promise<UserSettings> {
    const existing = this.userSettings.get(userId);
    const updated: UserSettings = {
      id: existing?.id || randomUUID(),
      userId,
      mealReminders: settings.mealReminders ?? existing?.mealReminders ?? true,
      symptomCheckins: settings.symptomCheckins ?? existing?.symptomCheckins ?? false,
      insightsUpdates: settings.insightsUpdates ?? existing?.insightsUpdates ?? true,
      anonymousAnalytics: settings.anonymousAnalytics ?? existing?.anonymousAnalytics ?? true,
      voiceToText: settings.voiceToText ?? existing?.voiceToText ?? false,
    };
    this.userSettings.set(userId, updated);
    return updated;
  }

  async getHealthProfile(userId: string): Promise<HealthProfile | undefined> {
    return this.healthProfiles.get(userId);
  }

  async createHealthProfile(userId: string, profile: InsertHealthProfile): Promise<HealthProfile> {
    const id = randomUUID();
    const healthProfile: HealthProfile = {
      id,
      userId,
      knownAllergies: profile.knownAllergies || null,
      customAllergies: profile.customAllergies || null,
      healthHistory: profile.healthHistory || null,
      trackingGoals: profile.trackingGoals || null,
      hasCompletedOnboarding: profile.hasCompletedOnboarding ?? false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.healthProfiles.set(userId, healthProfile);
    return healthProfile;
  }

  async updateHealthProfile(userId: string, profile: Partial<InsertHealthProfile>): Promise<HealthProfile> {
    const existing = this.healthProfiles.get(userId);
    const updated: HealthProfile = {
      id: existing?.id || randomUUID(),
      userId,
      knownAllergies: profile.knownAllergies ?? existing?.knownAllergies ?? null,
      customAllergies: profile.customAllergies ?? existing?.customAllergies ?? null,
      healthHistory: profile.healthHistory ?? existing?.healthHistory ?? null,
      trackingGoals: profile.trackingGoals ?? existing?.trackingGoals ?? null,
      hasCompletedOnboarding: profile.hasCompletedOnboarding ?? existing?.hasCompletedOnboarding ?? false,
      createdAt: existing?.createdAt || new Date(),
      updatedAt: new Date(),
    };
    this.healthProfiles.set(userId, updated);
    return updated;
  }
}

import { DatabaseStorage } from './db-storage';

// Initialize database storage and fallback to memory storage for development
let storage: IStorage;

async function initializeStorage(): Promise<IStorage> {
  try {
    if (process.env.DATABASE_URL) {
      const dbStorage = new DatabaseStorage();
      await dbStorage.initializeDefaultData();
      console.log('✓ Database storage initialized');
      return dbStorage;
    }
  } catch (error) {
    console.warn('⚠️ Database connection failed, falling back to memory storage:', error);
  }
  
  console.log('Using memory storage for development');
  return new MemStorage();
}

// Initialize storage asynchronously
const storagePromise = initializeStorage();
export const getStorage = () => storagePromise;
