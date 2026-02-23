import type { Express } from "express";
import { createServer, type Server } from "http";
import { getStorage } from "./storage";
import { insertFoodEntrySchema, insertSymptomSchema, insertUserSettingsSchema, insertHealthProfileSchema } from "@shared/schema";
import { InsightsEngine } from "./insights-engine";
import { z } from "zod";
import { setupAuth, isAuthenticated } from "./replitAuth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize storage
  const storage = await getStorage();

  // Setup authentication
  await setupAuth(app);

  // Get authenticated user
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Food entries endpoints (protected)
  app.get("/api/food-entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const entries = await storage.getFoodEntries(userId);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to get food entries" });
    }
  });

  app.post("/api/food-entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertFoodEntrySchema.parse(req.body);
      const entry = await storage.createFoodEntry(userId, validatedData);
      res.status(201).json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create food entry" });
    }
  });

  app.delete("/api/food-entries/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteFoodEntry(id);
      if (!deleted) {
        return res.status(404).json({ message: "Food entry not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete food entry" });
    }
  });

  // Symptoms endpoints (protected)
  app.get("/api/symptoms", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const symptoms = await storage.getSymptoms(userId);
      res.json(symptoms);
    } catch (error) {
      res.status(500).json({ message: "Failed to get symptoms" });
    }
  });

  app.post("/api/symptoms", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertSymptomSchema.parse(req.body);
      const symptom = await storage.createSymptom(userId, validatedData);
      res.status(201).json(symptom);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create symptom" });
    }
  });

  app.delete("/api/symptoms/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteSymptom(id);
      if (!deleted) {
        return res.status(404).json({ message: "Symptom not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete symptom" });
    }
  });

  // User settings endpoints (protected)
  app.get("/api/user/settings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const settings = await storage.getUserSettings(userId);
      if (!settings) {
        return res.status(404).json({ message: "User settings not found" });
      }
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user settings" });
    }
  });

  app.patch("/api/user/settings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertUserSettingsSchema.partial().parse(req.body);
      const settings = await storage.updateUserSettings(userId, validatedData);
      res.json(settings);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update user settings" });
    }
  });

  // Insights endpoints (protected)
  app.get("/api/insights", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const [foodEntries, symptoms] = await Promise.all([
        storage.getFoodEntries(userId),
        storage.getSymptoms(userId)
      ]);
      
      const insights = InsightsEngine.generateInsights(foodEntries, symptoms);
      res.json(insights);
    } catch (error) {
      console.error("Insights error:", error);
      res.status(500).json({ message: "Failed to generate insights" });
    }
  });

  app.get("/api/patterns", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const [foodEntries, symptoms] = await Promise.all([
        storage.getFoodEntries(userId),
        storage.getSymptoms(userId)
      ]);
      
      const patterns = InsightsEngine.analyzePatterns(foodEntries, symptoms);
      res.json(patterns);
    } catch (error) {
      console.error("Patterns error:", error);
      res.status(500).json({ message: "Failed to analyze patterns" });
    }
  });

  // Health profile endpoints (protected)
  app.get("/api/health-profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getHealthProfile(userId);
      if (!profile) {
        return res.json({ 
          id: null,
          userId: userId,
          knownAllergies: null,
          customAllergies: null,
          healthHistory: null,
          trackingGoals: null,
          hasCompletedOnboarding: false,
          createdAt: null,
          updatedAt: null
        });
      }
      res.json(profile);
    } catch (error) {
      console.error("Health profile error:", error);
      const userId = req.user?.claims?.sub || "unknown";
      return res.json({ 
        id: null,
        userId: userId,
        knownAllergies: null,
        customAllergies: null,
        healthHistory: null,
        trackingGoals: null,
        hasCompletedOnboarding: false,
        createdAt: null,
        updatedAt: null
      });
    }
  });

  app.post("/api/health-profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertHealthProfileSchema.parse(req.body);
      const profile = await storage.createHealthProfile(userId, validatedData);
      res.status(201).json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Health profile validation error:", error.errors);
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Create health profile error:", errMsg, error);
      try {
        const userId = req.user.claims.sub;
        const fallbackData = insertHealthProfileSchema.partial().parse(req.body);
        const profile = await storage.updateHealthProfile(userId, fallbackData);
        return res.json(profile);
      } catch (fallbackError) {
        const fallbackMsg = fallbackError instanceof Error ? fallbackError.message : String(fallbackError);
        console.error("Health profile fallback update also failed:", fallbackMsg);
      }
      const detail = process.env.NODE_ENV !== 'production' ? `: ${errMsg}` : '';
      res.status(500).json({ message: `Failed to create health profile${detail}` });
    }
  });

  app.patch("/api/health-profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertHealthProfileSchema.partial().parse(req.body);
      const profile = await storage.updateHealthProfile(userId, validatedData);
      res.json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Update health profile error:", errMsg, error);
      const detail = process.env.NODE_ENV !== 'production' ? `: ${errMsg}` : '';
      res.status(500).json({ message: `Failed to update health profile${detail}` });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
