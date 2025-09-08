import type { Express } from "express";
import { createServer, type Server } from "http";
import { getStorage } from "./storage";
import { insertFoodEntrySchema, insertSymptomSchema, insertUserSettingsSchema } from "@shared/schema";
import { InsightsEngine } from "./insights-engine";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Default user ID for demo purposes
  const DEFAULT_USER_ID = "default-user";
  
  // Initialize storage
  const storage = await getStorage();

  // Get current user
  app.get("/api/user", async (req, res) => {
    try {
      const user = await storage.getUser(DEFAULT_USER_ID);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  // Food entries endpoints
  app.get("/api/food-entries", async (req, res) => {
    try {
      const entries = await storage.getFoodEntries(DEFAULT_USER_ID);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to get food entries" });
    }
  });

  app.post("/api/food-entries", async (req, res) => {
    try {
      const validatedData = insertFoodEntrySchema.parse(req.body);
      const entry = await storage.createFoodEntry(DEFAULT_USER_ID, validatedData);
      res.status(201).json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create food entry" });
    }
  });

  app.delete("/api/food-entries/:id", async (req, res) => {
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

  // Symptoms endpoints
  app.get("/api/symptoms", async (req, res) => {
    try {
      const symptoms = await storage.getSymptoms(DEFAULT_USER_ID);
      res.json(symptoms);
    } catch (error) {
      res.status(500).json({ message: "Failed to get symptoms" });
    }
  });

  app.post("/api/symptoms", async (req, res) => {
    try {
      const validatedData = insertSymptomSchema.parse(req.body);
      const symptom = await storage.createSymptom(DEFAULT_USER_ID, validatedData);
      res.status(201).json(symptom);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create symptom" });
    }
  });

  app.delete("/api/symptoms/:id", async (req, res) => {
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

  // User settings endpoints
  app.get("/api/user/settings", async (req, res) => {
    try {
      const settings = await storage.getUserSettings(DEFAULT_USER_ID);
      if (!settings) {
        return res.status(404).json({ message: "User settings not found" });
      }
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user settings" });
    }
  });

  app.patch("/api/user/settings", async (req, res) => {
    try {
      const validatedData = insertUserSettingsSchema.partial().parse(req.body);
      const settings = await storage.updateUserSettings(DEFAULT_USER_ID, validatedData);
      res.json(settings);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update user settings" });
    }
  });

  // Insights endpoints
  app.get("/api/insights", async (req, res) => {
    try {
      const [foodEntries, symptoms] = await Promise.all([
        storage.getFoodEntries(DEFAULT_USER_ID),
        storage.getSymptoms(DEFAULT_USER_ID)
      ]);
      
      const insights = InsightsEngine.generateInsights(foodEntries, symptoms);
      res.json(insights);
    } catch (error) {
      console.error("Insights error:", error);
      res.status(500).json({ message: "Failed to generate insights" });
    }
  });

  app.get("/api/patterns", async (req, res) => {
    try {
      const [foodEntries, symptoms] = await Promise.all([
        storage.getFoodEntries(DEFAULT_USER_ID),
        storage.getSymptoms(DEFAULT_USER_ID)
      ]);
      
      const patterns = InsightsEngine.analyzePatterns(foodEntries, symptoms);
      res.json(patterns);
    } catch (error) {
      console.error("Patterns error:", error);
      res.status(500).json({ message: "Failed to analyze patterns" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
