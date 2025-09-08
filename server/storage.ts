import { 
  type User, 
  type InsertUser, 
  type FoodEntry, 
  type InsertFoodEntry,
  type Symptom,
  type InsertSymptom,
  type UserSettings,
  type InsertUserSettings
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private foodEntries: Map<string, FoodEntry>;
  private symptoms: Map<string, Symptom>;
  private userSettings: Map<string, UserSettings>;

  constructor() {
    this.users = new Map();
    this.foodEntries = new Map();
    this.symptoms = new Map();
    this.userSettings = new Map();
    
    // Create default user for demo
    this.createDefaultUser();
  }

  private async createDefaultUser() {
    const defaultUser: User = {
      id: "default-user",
      username: "sarah_johnson",
      email: "sarah@email.com",
      name: "Sarah Johnson",
      profileImage: "https://pixabay.com/get/gc68544acb7d4a544f319c1e7f7eeb57edd383a87a766e5cfa10b56758d8e5b8f692e451410feafb2e02e5b10344e6c75fb464266f77775a531891746c0b9db96_1280.jpg",
      createdAt: new Date(),
    };
    this.users.set(defaultUser.id, defaultUser);
    
    // Create default settings
    const defaultSettings: UserSettings = {
      id: randomUUID(),
      userId: defaultUser.id,
      mealReminders: true,
      symptomCheckins: false,
      insightsUpdates: true,
      anonymousAnalytics: true,
      voiceToText: false,
    };
    this.userSettings.set(defaultUser.id, defaultSettings);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      profileImage: insertUser.profileImage || null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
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
