import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Leaf, User, Star, AlertTriangle, CheckCircle, Search, TrendingUp, ChevronRight, X, History as HistoryIcon, Eye } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { trackFeatureView } from "@/lib/analytics";
import type { FoodEntry, Symptom } from "@shared/schema";

export default function Insights() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Track feature view on mount
    trackFeatureView("Insights_Dashboard");
  }, []);
  const [activeTab, setActiveTab] = useState<"all" | "week" | "symptoms">("all");
  const [selectedPattern, setSelectedPattern] = useState<any>(null);
  const [showPatternDetail, setShowPatternDetail] = useState(false);

  const { data: foodEntries = [] } = useQuery<FoodEntry[]>({
    queryKey: ["/api/food-entries"],
  });

  const { data: symptoms = [] } = useQuery<Symptom[]>({
    queryKey: ["/api/symptoms"],
  });

  const { data: insights } = useQuery<any>({
    queryKey: ["/api/insights"],
  });

  const { data: patterns = [] } = useQuery<any[]>({
    queryKey: ["/api/patterns"],
  });

  // Get consecutive tracking days
  const getConsecutiveDays = () => {
    if (foodEntries.length === 0) return 0;
    
    const today = new Date();
    const dates = foodEntries
      .map(entry => new Date(entry.timestamp!).toDateString())
      .filter((date, index, arr) => arr.indexOf(date) === index)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    
    let consecutiveDays = 0;
    let currentDate = new Date(today);
    
    for (let i = 0; i < dates.length; i++) {
      const entryDate = new Date(dates[i]);
      const diffInDays = Math.floor((currentDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffInDays === consecutiveDays) {
        consecutiveDays++;
        currentDate = entryDate;
      } else {
        break;
      }
    }
    
    return consecutiveDays;
  };

  const getWeeklyStats = () => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const recentEntries = foodEntries.filter(
      (entry) => new Date(entry.timestamp!) > weekAgo
    );
    const recentSymptoms = symptoms.filter(
      (symptom) => new Date(symptom.timestamp!) > weekAgo
    );

    const highSeveritySymptoms = recentSymptoms.filter(
      (symptom) => symptom.severity >= 4
    );

    const goodDays = recentEntries.filter(
      (entry) => entry.feeling === "good"
    ).length;

    const totalDays = Math.max(recentEntries.length, 1);
    const goodDaysPercentage = Math.round((goodDays / totalDays) * 100);

    return {
      mealsLogged: recentEntries.length,
      triggerAlerts: highSeveritySymptoms.length,
      goodDaysPercentage,
    };
  };

  // Navigation functions
  const navigateToHistory = (filters?: any) => {
    // Navigate to history page with optional filters
    setLocation('/history');
  };

  const handlePatternClick = (patternType: string, food: string, data: any) => {
    setSelectedPattern({
      type: patternType,
      food,
      data,
      id: `${patternType}-${food.replace(/\s+/g, '-')}`
    });
    setShowPatternDetail(true);
  };

  const handleWeeklyStatClick = (statType: 'meals' | 'triggers' | 'goodDays') => {
    switch (statType) {
      case 'meals':
        navigateToHistory({ dateRange: 'week', type: 'all' });
        break;
      case 'triggers':
        navigateToHistory({ dateRange: 'week', severityLevels: [4, 5] });
        break;
      case 'goodDays':
        navigateToHistory({ dateRange: 'week' });
        break;
    }
  };

  // Filter data based on active tab
  const getFilteredData = () => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    switch (activeTab) {
      case 'week':
        return {
          foodEntries: foodEntries.filter(entry => new Date(entry.timestamp!) > weekAgo),
          symptoms: symptoms.filter(symptom => new Date(symptom.timestamp!) > weekAgo)
        };
      case 'symptoms':
        return {
          foodEntries,
          symptoms: symptoms.filter(symptom => symptom.severity >= 3)
        };
      default:
        return { foodEntries, symptoms };
    }
  };

  const analyzePatterns = () => {
    const { foodEntries: filteredFoodEntries, symptoms: filteredSymptoms } = getFilteredData();
    
    if (filteredFoodEntries.length === 0 || filteredSymptoms.length === 0) {
      return { triggers: [], positives: [], investigating: [] };
    }

    // Analyze correlations between foods and symptoms
    const correlations = new Map<string, { 
      symptoms: string[], 
      count: number, 
      averageSeverity: number,
      timeDelays: number[]
    }>();

    // Look at symptoms that occurred within 8 hours of eating
    filteredSymptoms.forEach(symptom => {
      const symptomTime = new Date(symptom.timestamp!);
      
      filteredFoodEntries.forEach(entry => {
        const entryTime = new Date(entry.timestamp!);
        const timeDiff = symptomTime.getTime() - entryTime.getTime();
        const hoursAfter = timeDiff / (1000 * 60 * 60);
        
        // If symptom occurred 0.5-8 hours after eating
        if (hoursAfter >= 0.5 && hoursAfter <= 8) {
          const foodKey = entry.description.toLowerCase();
          
          if (!correlations.has(foodKey)) {
            correlations.set(foodKey, { 
              symptoms: [], 
              count: 0, 
              averageSeverity: 0,
              timeDelays: []
            });
          }
          
          const correlation = correlations.get(foodKey)!;
          correlation.symptoms.push(symptom.name);
          correlation.count += 1;
          correlation.averageSeverity = ((correlation.averageSeverity * (correlation.count - 1)) + symptom.severity) / correlation.count;
          correlation.timeDelays.push(hoursAfter);
        }
      });
    });

    // Find positive correlations (good feelings)
    const positiveCorrelations = new Map<string, number>();
    
    filteredFoodEntries.forEach(entry => {
      if (entry.feeling === "good") {
        const foodKey = entry.description.toLowerCase();
        positiveCorrelations.set(foodKey, (positiveCorrelations.get(foodKey) || 0) + 1);
      }
    });

    // Convert to arrays and sort
    const triggers = Array.from(correlations.entries())
      .filter(([_, data]) => data.count >= 2 && data.averageSeverity >= 3)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 3);

    const positives = Array.from(positiveCorrelations.entries())
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    const investigating = Array.from(correlations.entries())
      .filter(([_, data]) => data.count === 1 || (data.count >= 2 && data.averageSeverity < 3))
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 2);

    return { triggers, positives, investigating };
  };

  const stats = getWeeklyStats();
  const patternAnalysis = analyzePatterns();
  const consecutiveDays = getConsecutiveDays();

  // Get progress message based on consecutive days
  const getProgressMessage = () => {
    if (consecutiveDays === 0) return "Start your journey!";
    if (consecutiveDays <= 6) return `Building insights... ${consecutiveDays} days logged`;
    return "You're learning your triggers!";
  };

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-light">
        <div className="flex items-center">
          <div className="w-8 h-8 sage rounded-full flex items-center justify-center mr-3">
            <TrendingUp className="text-white text-sm" size={16} />
          </div>
          <div>
            <h1 className="font-semibold text-navy">Insights</h1>
            <p className="text-sm text-gray-medium">Your food patterns</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => navigateToHistory()}
          className="text-[hsl(142,25%,64%)] hover:bg-green-50 px-3 py-1 rounded-lg text-sm font-medium"
        >
          <HistoryIcon size={16} className="mr-1" />
          View All History
        </Button>
      </div>

      <div className="p-4">
        {/* Learning Banner */}
        <Card className="bg-[hsl(142,25%,64%)] bg-opacity-10 rounded-xl mb-6">
          <CardContent className="p-4">
            <div className="flex items-center">
              <Star className="text-[hsl(142,25%,64%)] mr-3" size={20} />
              <div>
                <h3 className="font-medium text-navy">{getProgressMessage()}</h3>
                <p className="text-sm text-gray-medium">
                  {consecutiveDays} days of consistent tracking
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Time Filter */}
        <div className="flex space-x-2 mb-6">
          <Button 
            size="sm"
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === "all" 
                ? "sage text-white" 
                : "bg-gray-100 text-gray-medium hover:bg-gray-200"
            }`}
          >
            All Time
          </Button>
          <Button 
            size="sm"
            onClick={() => setActiveTab("week")}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === "week" 
                ? "sage text-white" 
                : "bg-gray-100 text-gray-medium hover:bg-gray-200"
            }`}
          >
            This Week
          </Button>
          <Button 
            size="sm"
            onClick={() => setActiveTab("symptoms")}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === "symptoms" 
                ? "sage text-white" 
                : "bg-gray-100 text-gray-medium hover:bg-gray-200"
            }`}
          >
            Symptoms
          </Button>
        </div>

        {/* Key Patterns */}
        <div className="mb-8">
          <h3 className="font-semibold text-navy mb-4">Key Patterns</h3>

          <div className="space-y-4">
            {/* Potential Triggers */}
            {patternAnalysis.triggers.map(([food, data], index) => {
              const avgDelay = data.timeDelays.reduce((a, b) => a + b, 0) / data.timeDelays.length;
              const uniqueSymptoms = Array.from(new Set(data.symptoms));
              
              return (
                <Card 
                  key={`trigger-${index}`} 
                  className="bg-orange-50 border border-orange-200 rounded-xl cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handlePatternClick("trigger", food, data)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center">
                        <AlertTriangle className="text-orange-500 mr-2" size={16} />
                        <span className="font-medium text-navy">Potential Trigger</span>
                      </div>
                      <ChevronRight className="text-gray-400" size={16} />
                    </div>
                    <h4 className="font-semibold text-navy mb-1 capitalize">
                      {food} & {uniqueSymptoms[0]} Connection
                    </h4>
                    <p className="text-sm text-gray-medium mb-3">
                      Symptoms appeared after eating {food} {data.count} time{data.count > 1 ? 's' : ''}. 
                      Average severity: {data.averageSeverity.toFixed(1)}/5
                    </p>
                    <div className="flex items-center space-x-4 text-sm">
                      <Badge variant="outline" className="text-orange-600 border-orange-300">
                        {data.count} occurrence{data.count > 1 ? 's' : ''}
                      </Badge>
                      <span className="text-gray-medium">{avgDelay.toFixed(1)}h avg delay</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {/* Positive Patterns */}
            {patternAnalysis.positives.map(([food, count], index) => (
              <Card 
                key={`positive-${index}`} 
                className="bg-green-50 border border-green-200 rounded-xl cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => handlePatternClick("positive", food, { count })}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center">
                      <CheckCircle className="text-green-500 mr-2" size={16} />
                      <span className="font-medium text-navy">Positive Pattern</span>
                    </div>
                    <ChevronRight className="text-gray-400" size={16} />
                  </div>
                  <h4 className="font-semibold text-navy mb-1 capitalize">{food} Boosts Wellbeing</h4>
                  <p className="text-sm text-gray-medium mb-3">
                    You consistently feel good after eating {food}. {count} positive entries logged.
                  </p>
                  <div className="flex items-center space-x-4 text-sm">
                    <Badge variant="outline" className="text-green-600 border-green-300">
                      {count} positive meal{count > 1 ? 's' : ''}
                    </Badge>
                    <Badge variant="outline" className="text-green-600 border-green-300">
                      Feel good
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Investigating */}
            {patternAnalysis.investigating.map(([food, data], index) => (
              <Card 
                key={`investigating-${index}`} 
                className="bg-gray-50 border border-gray-200 rounded-xl cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => handlePatternClick("investigating", food, data)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center">
                      <Search className="text-gray-500 mr-2" size={16} />
                      <span className="font-medium text-navy">Investigating</span>
                    </div>
                    <ChevronRight className="text-gray-400" size={16} />
                  </div>
                  <h4 className="font-semibold text-navy mb-1 capitalize">{food} Sensitivity</h4>
                  <p className="text-sm text-gray-medium mb-3">
                    {data.count === 1 ? "One correlation detected" : "Mixed results"} with {food}. 
                    Need more data to confirm patterns.
                  </p>
                  <div className="flex items-center space-x-4 text-sm">
                    <Badge variant="outline" className="text-gray-600 border-gray-300">
                      {data.count} occurrence{data.count > 1 ? 's' : ''}
                    </Badge>
                    <Badge variant="outline" className="text-blue-600 border-blue-300">
                      Needs more data
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* No patterns message */}
            {patternAnalysis.triggers.length === 0 && patternAnalysis.positives.length === 0 && patternAnalysis.investigating.length === 0 && (
              <Card className="bg-gray-50 border border-gray-200 rounded-xl">
                <CardContent className="p-6 text-center">
                  <p className="text-gray-medium">
                    Keep logging meals and symptoms to discover patterns. 
                    We need more data to identify correlations.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* This Week's Summary */}
        <Card className="border border-light rounded-xl mb-6">
          <CardContent className="p-4">
            <h3 className="font-semibold text-navy mb-4">This Week's Summary</h3>

            <div className="grid grid-cols-3 gap-4 text-center">
              <button 
                onClick={() => handleWeeklyStatClick('meals')}
                className="hover:bg-gray-50 rounded-lg p-2 transition-colors"
              >
                <div className="text-2xl font-bold text-gray-medium">{stats.mealsLogged}</div>
                <div className="text-sm text-gray-medium">Meals logged</div>
              </button>
              <button 
                onClick={() => handleWeeklyStatClick('triggers')}
                className="hover:bg-gray-50 rounded-lg p-2 transition-colors"
              >
                <div className="text-2xl font-bold text-orange-500">{stats.triggerAlerts}</div>
                <div className="text-sm text-gray-medium">Trigger alerts</div>
              </button>
              <button 
                onClick={() => handleWeeklyStatClick('goodDays')}
                className="hover:bg-gray-50 rounded-lg p-2 transition-colors"
              >
                <div className="text-2xl font-bold text-green-500">{stats.goodDaysPercentage}%</div>
                <div className="text-sm text-gray-medium">Good days</div>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Symptoms */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-navy">Recent Symptoms</h3>
            <Button 
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/history?filter=symptoms')}
              className="text-[hsl(142,25%,64%)] hover:bg-green-50 px-2 py-1 text-sm"
            >
              <Eye size={14} className="mr-1" />
              View All
            </Button>
          </div>

          {symptoms.length === 0 ? (
            <Card className="border border-light rounded-xl">
              <CardContent className="p-6 text-center">
                <p className="text-gray-medium">No symptoms logged yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {symptoms.slice(0, 3).map((symptom) => {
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
                  <Card 
                    key={symptom.id} 
                    className={`${severityColors[symptom.severity as keyof typeof severityColors]} rounded-xl`}
                  >
                    <CardContent className="flex items-center justify-between p-3">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-white bg-opacity-50 rounded-full flex items-center justify-center mr-3">
                          <div className="w-2 h-2 bg-current rounded-full"></div>
                        </div>
                        <div>
                          <h4 className="font-medium text-navy capitalize">{symptom.name}</h4>
                          <p className="text-sm text-gray-medium">
                            {new Date(symptom.timestamp!).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "numeric",
                              minute: "2-digit",
                              hour12: true,
                            })}
                          </p>
                        </div>
                      </div>
                      <Badge 
                        className={`text-xs px-2 py-1 rounded ${severityBadgeColors[symptom.severity as keyof typeof severityBadgeColors]}`}
                      >
                        {severityLabels[symptom.severity as keyof typeof severityLabels]}
                      </Badge>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Pattern Detail Modal */}
      {showPatternDetail && selectedPattern && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
          <Card className="bg-white rounded-t-xl w-full max-h-[80vh] overflow-y-auto">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-navy text-lg">Pattern Details</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowPatternDetail(false)}
                >
                  <X size={20} />
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-navy text-xl mb-2 capitalize">
                    {selectedPattern.food} Pattern
                  </h4>
                  <Badge className={`${
                    selectedPattern.type === 'trigger' ? 'bg-orange-100 text-orange-700' :
                    selectedPattern.type === 'positive' ? 'bg-green-100 text-green-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {selectedPattern.type === 'trigger' ? 'Potential Trigger' :
                     selectedPattern.type === 'positive' ? 'Positive Pattern' :
                     'Under Investigation'}
                  </Badge>
                </div>

                {selectedPattern.type === 'trigger' && (
                  <div className="bg-orange-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-700 mb-3">
                      <strong>Symptoms:</strong> {Array.from(new Set(selectedPattern.data.symptoms)).join(', ')}
                    </p>
                    <p className="text-sm text-gray-700 mb-3">
                      <strong>Occurrences:</strong> {selectedPattern.data.count} times
                    </p>
                    <p className="text-sm text-gray-700 mb-3">
                      <strong>Average Severity:</strong> {selectedPattern.data.averageSeverity?.toFixed(1)}/5
                    </p>
                    <p className="text-sm text-gray-700">
                      <strong>Typical Delay:</strong> {selectedPattern.data.timeDelays ? 
                        (selectedPattern.data.timeDelays.reduce((a: number, b: number) => a + b, 0) / selectedPattern.data.timeDelays.length).toFixed(1) 
                        : 'N/A'} hours after eating
                    </p>
                  </div>
                )}

                {selectedPattern.type === 'positive' && (
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-700">
                      You've logged {selectedPattern.data.count} positive meals with {selectedPattern.food}. 
                      This food consistently makes you feel good and could be a great addition to your regular diet.
                    </p>
                  </div>
                )}

                {selectedPattern.type === 'investigating' && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-700">
                      We've detected some correlations with {selectedPattern.food}, but need more data to confirm. 
                      Keep logging your meals and symptoms to help us identify clear patterns.
                    </p>
                  </div>
                )}

                <div className="pt-4">
                  <Button
                    className="w-full sage text-white"
                    onClick={() => {
                      setShowPatternDetail(false);
                      navigateToHistory();
                    }}
                  >
                    View Related Entries in History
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
