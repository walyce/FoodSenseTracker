import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, History as HistoryIcon, Filter, Camera, Utensils, AlertTriangle } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { FoodEntry, Symptom } from "@shared/schema";

type FilterType = "all" | "food" | "symptoms";

interface TimelineEntry {
  id: string;
  type: "food" | "symptom";
  timestamp: string;
  data: FoodEntry | Symptom;
}

export default function History() {
  const [, setLocation] = useLocation();
  const [filter, setFilter] = useState<FilterType>("all");

  const { data: foodEntries = [] } = useQuery<FoodEntry[]>({
    queryKey: ["/api/food-entries"],
  });

  const { data: symptoms = [] } = useQuery<Symptom[]>({
    queryKey: ["/api/symptoms"],
  });

  // Combine and sort entries by timestamp
  const createTimelineEntries = (): TimelineEntry[] => {
    const timeline: TimelineEntry[] = [];

    foodEntries.forEach((entry) => {
      if (entry.timestamp) {
        timeline.push({
          id: `food-${entry.id}`,
          type: "food",
          timestamp: entry.timestamp,
          data: entry,
        });
      }
    });

    symptoms.forEach((symptom) => {
      if (symptom.timestamp) {
        timeline.push({
          id: `symptom-${symptom.id}`,
          type: "symptom",
          timestamp: symptom.timestamp,
          data: symptom,
        });
      }
    });

    return timeline.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  const timelineEntries = createTimelineEntries();

  // Filter entries based on selected filter
  const filteredEntries = timelineEntries.filter((entry) => {
    if (filter === "all") return true;
    return entry.type === filter.replace("symptoms", "symptom");
  });

  // Group entries by date
  const groupEntriesByDate = (entries: TimelineEntry[]) => {
    const grouped: Record<string, TimelineEntry[]> = {};
    
    entries.forEach((entry) => {
      const date = new Date(entry.timestamp).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      });
      
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(entry);
    });

    return grouped;
  };

  const groupedEntries = groupEntriesByDate(filteredEntries);

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const renderFoodEntry = (entry: FoodEntry) => (
    <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Utensils className="text-green-600" size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-navy">Food Entry</h4>
              <span className="text-sm text-gray-medium">{formatTime(entry.timestamp!)}</span>
            </div>
            <p className="text-sm text-gray-dark mb-2">{entry.description}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {entry.photoUrl && (
                  <div className="flex items-center text-xs text-gray-medium">
                    <Camera size={12} className="mr-1" />
                    Photo
                  </div>
                )}
                <Badge 
                  className={`text-xs px-2 py-1 rounded ${
                    entry.feeling === "good" ? "bg-green-200 text-green-700" :
                    entry.feeling === "neutral" ? "bg-gray-200 text-gray-700" :
                    "bg-red-200 text-red-700"
                  }`}
                >
                  Feeling {entry.feeling}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderSymptomEntry = (symptom: Symptom) => {
    const severityColors = {
      1: "bg-green-50 border-green-200",
      2: "bg-green-50 border-green-200",
      3: "bg-gray-50 border-gray-200",
      4: "bg-orange-50 border-orange-200",
      5: "bg-red-50 border-red-200",
    };

    const severityLabels = {
      1: "Very Low",
      2: "Low",
      3: "Moderate",
      4: "High",
      5: "Very High",
    };

    const severityBadgeColors = {
      1: "bg-green-200 text-green-700",
      2: "bg-green-200 text-green-700",
      3: "bg-gray-200 text-gray-700",
      4: "bg-orange-200 text-orange-700",
      5: "bg-red-200 text-red-700",
    };

    return (
      <Card className={`${severityColors[symptom.severity as keyof typeof severityColors]} rounded-xl`}>
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 bg-white bg-opacity-50 rounded-full flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="text-current" size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-navy">Symptom</h4>
                <span className="text-sm text-gray-medium">{formatTime(symptom.timestamp!)}</span>
              </div>
              <p className="text-sm text-gray-dark mb-2 capitalize">{symptom.name}</p>
              <div className="flex items-center justify-between">
                <Badge 
                  className={`text-xs px-2 py-1 rounded ${severityBadgeColors[symptom.severity as keyof typeof severityBadgeColors]}`}
                >
                  {severityLabels[symptom.severity as keyof typeof severityLabels]}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Header */}
      <div className="flex items-center p-4 border-b border-light">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => setLocation("/diary")}
          className="mr-4"
        >
          <ArrowLeft className="text-gray-medium" size={20} />
        </Button>
        <div className="flex items-center flex-1">
          <div className="w-8 h-8 sage rounded-full flex items-center justify-center mr-3">
            <HistoryIcon className="text-white text-sm" size={16} />
          </div>
          <div>
            <h1 className="font-semibold text-navy">History</h1>
            <p className="text-sm text-gray-medium">Your complete timeline</p>
          </div>
        </div>
        <Button variant="ghost" size="icon">
          <Filter className="text-gray-medium" size={20} />
        </Button>
      </div>

      <div className="p-4" style={{ backgroundColor: '#F8F9FA' }}>
        {/* Filter Buttons */}
        <div className="flex space-x-2 mb-6">
          <Button 
            size="sm"
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg font-medium ${
              filter === "all" 
                ? "sage text-white" 
                : "bg-white text-gray-medium border border-gray-200"
            }`}
          >
            All Entries
          </Button>
          <Button 
            size="sm"
            onClick={() => setFilter("food")}
            className={`px-4 py-2 rounded-lg font-medium ${
              filter === "food" 
                ? "sage text-white" 
                : "bg-white text-gray-medium border border-gray-200"
            }`}
          >
            Food Only
          </Button>
          <Button 
            size="sm"
            onClick={() => setFilter("symptoms")}
            className={`px-4 py-2 rounded-lg font-medium ${
              filter === "symptoms" 
                ? "sage text-white" 
                : "bg-white text-gray-medium border border-gray-200"
            }`}
          >
            Symptoms Only
          </Button>
        </div>

        {/* Timeline */}
        {filteredEntries.length === 0 ? (
          <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <CardContent className="p-6 text-center">
              <p className="text-gray-medium">
                {filter === "all" 
                  ? "No entries found. Start by logging some food or symptoms."
                  : `No ${filter} entries found.`
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedEntries).map(([date, entries]) => (
              <div key={date}>
                <h3 className="font-semibold text-navy mb-4 px-2">{date}</h3>
                <div className="space-y-3">
                  {entries.map((entry) => (
                    <div key={entry.id}>
                      {entry.type === "food" 
                        ? renderFoodEntry(entry.data as FoodEntry)
                        : renderSymptomEntry(entry.data as Symptom)
                      }
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}