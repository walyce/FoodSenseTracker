import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, History as HistoryIcon, Filter, Camera, Utensils, AlertTriangle, X, Calendar, Clock, Download, Share2 } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { trackFeatureView } from "@/lib/analytics";
import { downloadMedicalReport, shareMedicalReport, canShareFiles } from "@/lib/generateMedicalReport";
import type { FoodEntry, Symptom } from "@shared/schema";

type FilterType = "all" | "food" | "symptoms";

interface FilterOptions {
  type: FilterType;
  dateRange: "all" | "week" | "month" | "3months" | "custom";
  customStartDate?: string;
  customEndDate?: string;
  symptoms: string[];
  severityLevels: number[];
  withPhotos?: boolean;
  withoutPhotos?: boolean;
}

interface TimelineEntry {
  id: string;
  type: "food" | "symptom";
  timestamp: string;
  data: FoodEntry | Symptom;
}

export default function History() {
  const [, setLocation] = useLocation();
  const [filter, setFilter] = useState<FilterType>("all");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();
  const [filters, setFilters] = useState<FilterOptions>({
    type: "all",
    dateRange: "all",
    symptoms: [],
    severityLevels: [1, 2, 3, 4, 5],
    withPhotos: undefined,
    withoutPhotos: undefined,
  });

  useEffect(() => {
    trackFeatureView("History_Timeline");
  }, []);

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

  // Advanced filtering logic
  const applyFilters = (entries: TimelineEntry[]): TimelineEntry[] => {
    return entries.filter((entry) => {
      // Type filter
      if (filters.type !== "all" && entry.type !== filters.type.replace("symptoms", "symptom")) {
        return false;
      }

      // Date range filter
      const entryDate = new Date(entry.timestamp);
      const now = new Date();
      
      if (filters.dateRange !== "all") {
        let cutoffDate: Date;
        switch (filters.dateRange) {
          case "week":
            cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case "month":
            cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            break;
          case "3months":
            cutoffDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
            break;
          case "custom":
            if (filters.customStartDate && entryDate < new Date(filters.customStartDate)) return false;
            if (filters.customEndDate && entryDate > new Date(filters.customEndDate)) return false;
            return true;
          default:
            cutoffDate = new Date(0);
        }
        if (entryDate < cutoffDate) return false;
      }

      // Symptom-specific filters
      if (entry.type === "symptom") {
        const symptom = entry.data as Symptom;
        
        // Severity filter
        if (!filters.severityLevels.includes(symptom.severity)) return false;
        
        // Specific symptoms filter
        if (filters.symptoms.length > 0 && !filters.symptoms.includes(symptom.name)) return false;
      }

      // Food entry filters
      if (entry.type === "food") {
        const foodEntry = entry.data as FoodEntry;
        
        // Photo filters
        if (filters.withPhotos === true && !foodEntry.photoUrl) return false;
        if (filters.withoutPhotos === true && foodEntry.photoUrl) return false;
      }

      return true;
    });
  };

  const filteredEntries = applyFilters(timelineEntries);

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

  const handleDownloadPDF = async () => {
    setIsExporting(true);
    setShowExportMenu(false);
    try {
      downloadMedicalReport({ foodEntries, symptoms });
      toast({
        title: "Report Downloaded",
        description: "Your health report has been saved as a PDF.",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Could not generate the PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleSharePDF = async () => {
    setIsExporting(true);
    setShowExportMenu(false);
    try {
      const shared = await shareMedicalReport({ foodEntries, symptoms });
      if (!shared) {
        toast({
          title: "Sharing Not Supported",
          description: "Your device doesn't support file sharing. Please use Download instead.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Share Failed",
        description: "Could not share the PDF. Please try downloading instead.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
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
        <div className="relative">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setShowExportMenu(!showExportMenu)}
            disabled={isExporting || (foodEntries.length === 0 && symptoms.length === 0)}
            data-testid="button-export"
          >
            {isExporting ? (
              <div className="w-5 h-5 border-2 border-[hsl(142,25%,64%)] border-t-transparent rounded-full animate-spin" />
            ) : (
              <Download className="text-gray-medium" size={20} />
            )}
          </Button>
          
          {showExportMenu && (
            <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50 min-w-[160px]">
              <button
                onClick={handleDownloadPDF}
                className="w-full px-4 py-2 text-left text-sm text-navy hover:bg-gray-50 flex items-center"
                data-testid="button-download-pdf"
              >
                <Download size={16} className="mr-2 text-[hsl(142,25%,64%)]" />
                Download PDF
              </button>
              {canShareFiles() && (
                <button
                  onClick={handleSharePDF}
                  className="w-full px-4 py-2 text-left text-sm text-navy hover:bg-gray-50 flex items-center"
                  data-testid="button-share-pdf"
                >
                  <Share2 size={16} className="mr-2 text-[hsl(142,25%,64%)]" />
                  Share / Email
                </button>
              )}
            </div>
          )}
        </div>
        
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => setShowFilterModal(true)}
        >
          <Filter className="text-gray-medium" size={20} />
        </Button>
      </div>

      {showExportMenu && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowExportMenu(false)} 
        />
      )}

      <div className="p-4" style={{ backgroundColor: '#F8F9FA' }}>
        {/* Filter Buttons */}
        <div className="flex space-x-2 mb-6">
          <Button 
            size="sm"
            onClick={() => setFilters({...filters, type: "all"})}
            className={`px-4 py-2 rounded-lg font-medium ${
              filters.type === "all" 
                ? "sage text-white" 
                : "bg-white text-gray-medium border border-gray-200"
            }`}
          >
            All Entries
          </Button>
          <Button 
            size="sm"
            onClick={() => setFilters({...filters, type: "food"})}
            className={`px-4 py-2 rounded-lg font-medium ${
              filters.type === "food" 
                ? "sage text-white" 
                : "bg-white text-gray-medium border border-gray-200"
            }`}
          >
            Food Only
          </Button>
          <Button 
            size="sm"
            onClick={() => setFilters({...filters, type: "symptoms"})}
            className={`px-4 py-2 rounded-lg font-medium ${
              filters.type === "symptoms" 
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

      {/* Filter Modal */}
      {showFilterModal && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end"
          onClick={() => setShowFilterModal(false)}
        >
          <Card 
            className="bg-white rounded-t-xl w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-navy text-lg">Filter Options</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowFilterModal(false)}
                >
                  <X size={20} />
                </Button>
              </div>

              <div className="space-y-6">
                {/* Date Range */}
                <div>
                  <Label className="font-medium text-navy mb-3 block">Date Range</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: "all", label: "All Time" },
                      { value: "week", label: "Last Week" },
                      { value: "month", label: "Last Month" },
                      { value: "3months", label: "Last 3 Months" },
                    ].map((option) => (
                      <Button
                        key={option.value}
                        variant="outline"
                        size="sm"
                        onClick={() => setFilters({...filters, dateRange: option.value as any})}
                        className={`${
                          filters.dateRange === option.value
                            ? "sage text-white border-[hsl(142,25%,64%)]"
                            : "bg-white"
                        }`}
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Severity Levels (for symptoms) */}
                <div>
                  <Label className="font-medium text-navy mb-3 block">Symptom Severity</Label>
                  <div className="grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map((level) => {
                      const labels = ["Very Low", "Low", "Moderate", "High", "Very High"];
                      const isSelected = filters.severityLevels.includes(level);
                      return (
                        <Button
                          key={level}
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newLevels = isSelected
                              ? filters.severityLevels.filter(l => l !== level)
                              : [...filters.severityLevels, level];
                            setFilters({...filters, severityLevels: newLevels});
                          }}
                          className={`text-xs p-2 ${
                            isSelected
                              ? "sage text-white border-[hsl(142,25%,64%)]"
                              : "bg-white"
                          }`}
                        >
                          <div className="text-center">
                            <div className="font-bold">{level}</div>
                            <div className="text-xs">{labels[level - 1]}</div>
                          </div>
                        </Button>
                      );
                    })}
                  </div>
                </div>

                {/* Photo Filters */}
                <div>
                  <Label className="font-medium text-navy mb-3 block">Food Photos</Label>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">With photos only</span>
                      <Switch
                        checked={filters.withPhotos === true}
                        onCheckedChange={(checked) =>
                          setFilters({...filters, withPhotos: checked ? true : undefined, withoutPhotos: checked ? undefined : filters.withoutPhotos})
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Without photos only</span>
                      <Switch
                        checked={filters.withoutPhotos === true}
                        onCheckedChange={(checked) =>
                          setFilters({...filters, withoutPhotos: checked ? true : undefined, withPhotos: checked ? undefined : filters.withPhotos})
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3 pt-4">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setFilters({
                        type: "all",
                        dateRange: "all",
                        symptoms: [],
                        severityLevels: [1, 2, 3, 4, 5],
                        withPhotos: undefined,
                        withoutPhotos: undefined,
                      });
                    }}
                  >
                    Clear All
                  </Button>
                  <Button
                    className="flex-1 sage text-white"
                    onClick={() => setShowFilterModal(false)}
                  >
                    Apply Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}