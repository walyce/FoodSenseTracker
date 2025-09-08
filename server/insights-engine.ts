import type { FoodEntry, Symptom } from '@shared/schema';

export interface PatternAnalysis {
  trigger: string;
  correlation: number;
  occurrences: number;
  avgSeverity: number;
  timeToSymptoms: number; // hours
  lastOccurrence: Date;
  confidence: 'low' | 'medium' | 'high';
}

export interface InsightsSummary {
  totalEntries: number;
  totalSymptoms: number;
  averageWellness: number;
  topTriggers: PatternAnalysis[];
  weeklyTrends: {
    week: string;
    entries: number;
    symptoms: number;
    avgSeverity: number;
  }[];
  recentPatterns: {
    food: string;
    symptoms: string[];
    date: Date;
  }[];
}

export class InsightsEngine {
  /**
   * Analyze correlations between food entries and symptoms
   */
  static analyzePatterns(foodEntries: FoodEntry[], symptoms: Symptom[]): PatternAnalysis[] {
    const patterns = new Map<string, {
      count: number;
      severities: number[];
      timeDiffs: number[];
      lastOccurrence: Date;
    }>();

    // For each symptom, find food entries that occurred within 24 hours before
    symptoms.forEach(symptom => {
      const symptomTime = new Date(symptom.timestamp!).getTime();
      
      foodEntries.forEach(food => {
        const foodTime = new Date(food.timestamp!).getTime();
        const timeDiff = (symptomTime - foodTime) / (1000 * 60 * 60); // hours
        
        // Only consider foods eaten within 24 hours before symptom
        if (timeDiff > 0 && timeDiff <= 24) {
          const foodKey = food.description.toLowerCase();
          
          if (!patterns.has(foodKey)) {
            patterns.set(foodKey, {
              count: 0,
              severities: [],
              timeDiffs: [],
              lastOccurrence: new Date(symptom.timestamp!)
            });
          }
          
          const pattern = patterns.get(foodKey)!;
          pattern.count++;
          pattern.severities.push(symptom.severity);
          pattern.timeDiffs.push(timeDiff);
          
          if (new Date(symptom.timestamp!) > pattern.lastOccurrence) {
            pattern.lastOccurrence = new Date(symptom.timestamp!);
          }
        }
      });
    });

    // Calculate correlation scores and convert to PatternAnalysis
    const analyses: PatternAnalysis[] = [];
    
    patterns.forEach((data, foodName) => {
      if (data.count >= 2) { // Only show patterns with at least 2 occurrences
        const avgSeverity = data.severities.reduce((a, b) => a + b, 0) / data.severities.length;
        const avgTimeToSymptoms = data.timeDiffs.reduce((a, b) => a + b, 0) / data.timeDiffs.length;
        
        // Simple correlation score based on frequency and severity
        const totalFoodOccurrences = foodEntries.filter(f => 
          f.description.toLowerCase() === foodName
        ).length;
        
        const correlation = totalFoodOccurrences > 0 ? 
          (data.count / totalFoodOccurrences) * (avgSeverity / 5) : 0;
        
        const confidence = data.count >= 5 ? 'high' : 
                          data.count >= 3 ? 'medium' : 'low';

        analyses.push({
          trigger: foodName,
          correlation: Math.min(correlation, 1), // Cap at 1.0
          occurrences: data.count,
          avgSeverity,
          timeToSymptoms: avgTimeToSymptoms,
          lastOccurrence: data.lastOccurrence,
          confidence
        });
      }
    });

    // Sort by correlation strength
    return analyses.sort((a, b) => b.correlation - a.correlation);
  }

  /**
   * Generate comprehensive insights summary
   */
  static generateInsights(foodEntries: FoodEntry[], symptoms: Symptom[]): InsightsSummary {
    const patterns = this.analyzePatterns(foodEntries, symptoms);
    const topTriggers = patterns.slice(0, 5); // Top 5 triggers

    // Calculate average wellness from food entries
    const goodEntries = foodEntries.filter(e => e.feeling === 'good').length;
    const averageWellness = foodEntries.length > 0 ? 
      (goodEntries / foodEntries.length) * 100 : 0;

    // Generate weekly trends
    const weeklyTrends = this.calculateWeeklyTrends(foodEntries, symptoms);

    // Find recent patterns (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentPatterns = this.findRecentPatterns(foodEntries, symptoms, sevenDaysAgo);

    return {
      totalEntries: foodEntries.length,
      totalSymptoms: symptoms.length,
      averageWellness: Math.round(averageWellness),
      topTriggers,
      weeklyTrends,
      recentPatterns
    };
  }

  private static calculateWeeklyTrends(foodEntries: FoodEntry[], symptoms: Symptom[]) {
    const weeks = new Map<string, { entries: number; symptoms: number; severities: number[] }>();
    
    // Process food entries
    foodEntries.forEach(entry => {
      const week = this.getWeekKey(new Date(entry.timestamp!));
      if (!weeks.has(week)) {
        weeks.set(week, { entries: 0, symptoms: 0, severities: [] });
      }
      weeks.get(week)!.entries++;
    });
    
    // Process symptoms
    symptoms.forEach(symptom => {
      const week = this.getWeekKey(new Date(symptom.timestamp!));
      if (!weeks.has(week)) {
        weeks.set(week, { entries: 0, symptoms: 0, severities: [] });
      }
      const weekData = weeks.get(week)!;
      weekData.symptoms++;
      weekData.severities.push(symptom.severity);
    });
    
    // Convert to array and calculate averages
    return Array.from(weeks.entries())
      .map(([week, data]) => ({
        week,
        entries: data.entries,
        symptoms: data.symptoms,
        avgSeverity: data.severities.length > 0 ?
          Math.round((data.severities.reduce((a, b) => a + b, 0) / data.severities.length) * 10) / 10 :
          0
      }))
      .sort((a, b) => a.week.localeCompare(b.week))
      .slice(-8); // Last 8 weeks
  }

  private static findRecentPatterns(foodEntries: FoodEntry[], symptoms: Symptom[], since: Date) {
    const recentSymptoms = symptoms.filter(s => new Date(s.timestamp!) >= since);
    const patterns: { food: string; symptoms: string[]; date: Date }[] = [];
    
    recentSymptoms.forEach(symptom => {
      const symptomTime = new Date(symptom.timestamp!);
      const dayStart = new Date(symptomTime);
      dayStart.setHours(0, 0, 0, 0);
      
      const dayEnd = new Date(symptomTime);
      dayEnd.setHours(23, 59, 59, 999);
      
      // Find food entries from the same day
      const dayFoods = foodEntries.filter(food => {
        const foodTime = new Date(food.timestamp!);
        return foodTime >= dayStart && foodTime <= dayEnd && foodTime <= symptomTime;
      });
      
      if (dayFoods.length > 0) {
        // Group by day to avoid duplicates
        const dateKey = dayStart.toISOString().split('T')[0];
        const existing = patterns.find(p => 
          p.date.toISOString().split('T')[0] === dateKey
        );
        
        if (existing) {
          if (!existing.symptoms.includes(symptom.name)) {
            existing.symptoms.push(symptom.name);
          }
        } else {
          patterns.push({
            food: dayFoods.map(f => f.description).join(', '),
            symptoms: [symptom.name],
            date: symptomTime
          });
        }
      }
    });
    
    return patterns.slice(0, 5); // Most recent 5 patterns
  }

  private static getWeekKey(date: Date): string {
    const year = date.getFullYear();
    const week = this.getWeekNumber(date);
    return `${year}-W${week.toString().padStart(2, '0')}`;
  }

  private static getWeekNumber(date: Date): number {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  }
}