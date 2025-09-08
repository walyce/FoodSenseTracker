import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Leaf, User, Star, AlertTriangle, CheckCircle, Search, TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { FoodEntry, Symptom } from "@shared/schema";

export default function Insights() {
  const { data: foodEntries = [] } = useQuery<FoodEntry[]>({
    queryKey: ["/api/food-entries"],
  });

  const { data: symptoms = [] } = useQuery<Symptom[]>({
    queryKey: ["/api/symptoms"],
  });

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

  const analyzePatterns = () => {
    if (foodEntries.length === 0 || symptoms.length === 0) {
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
    symptoms.forEach(symptom => {
      const symptomTime = new Date(symptom.timestamp!);
      
      foodEntries.forEach(entry => {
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
    
    foodEntries.forEach(entry => {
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
  const patterns = analyzePatterns();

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
        <Button variant="ghost" size="icon">
          <User className="text-gray-medium" size={20} />
        </Button>
      </div>

      <div className="p-4">
        {/* Learning Banner */}
        <Card className="bg-[hsl(142,25%,64%)] bg-opacity-10 rounded-xl mb-6">
          <CardContent className="p-4">
            <div className="flex items-center">
              <Star className="text-[hsl(142,25%,64%)] mr-3" size={20} />
              <div>
                <h3 className="font-medium text-navy">You're learning your triggers!</h3>
                <p className="text-sm text-gray-medium">
                  {foodEntries.length} days of consistent tracking
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Time Filter */}
        <div className="flex space-x-2 mb-6">
          <Button 
            size="sm"
            className="px-4 py-2 sage text-white rounded-lg font-medium"
          >
            All Time
          </Button>
          <Button 
            variant="outline"
            size="sm"
            className="px-4 py-2 bg-gray-100 text-gray-medium rounded-lg"
          >
            This Week
          </Button>
          <Button 
            variant="outline"
            size="sm"
            className="px-4 py-2 bg-gray-100 text-gray-medium rounded-lg"
          >
            Symptoms
          </Button>
        </div>

        {/* Key Patterns */}
        <div className="mb-8">
          <h3 className="font-semibold text-navy mb-4">Key Patterns</h3>

          <div className="space-y-4">
            {/* Potential Triggers */}
            {patterns.triggers.map(([food, data], index) => {
              const avgDelay = data.timeDelays.reduce((a, b) => a + b, 0) / data.timeDelays.length;
              const uniqueSymptoms = [...new Set(data.symptoms)];
              
              return (
                <Card key={`trigger-${index}`} className="bg-orange-50 border border-orange-200 rounded-xl">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center">
                        <AlertTriangle className="text-orange-500 mr-2" size={16} />
                        <span className="font-medium text-navy">Potential Trigger</span>
                      </div>
                      <Button variant="ghost" size="icon">
                        <div className="text-gray-light">›</div>
                      </Button>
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
            {patterns.positives.map(([food, count], index) => (
              <Card key={`positive-${index}`} className="bg-green-50 border border-green-200 rounded-xl">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center">
                      <CheckCircle className="text-green-500 mr-2" size={16} />
                      <span className="font-medium text-navy">Positive Pattern</span>
                    </div>
                    <Button variant="ghost" size="icon">
                      <div className="text-gray-light">›</div>
                    </Button>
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
            {patterns.investigating.map(([food, data], index) => (
              <Card key={`investigating-${index}`} className="bg-gray-50 border border-gray-200 rounded-xl">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center">
                      <Search className="text-gray-500 mr-2" size={16} />
                      <span className="font-medium text-navy">Investigating</span>
                    </div>
                    <Button variant="ghost" size="icon">
                      <div className="text-gray-light">›</div>
                    </Button>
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
            {patterns.triggers.length === 0 && patterns.positives.length === 0 && patterns.investigating.length === 0 && (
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
              <div>
                <div className="text-2xl font-bold text-gray-medium">{stats.mealsLogged}</div>
                <div className="text-sm text-gray-medium">Meals logged</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-500">{stats.triggerAlerts}</div>
                <div className="text-sm text-gray-medium">Trigger alerts</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-500">{stats.goodDaysPercentage}%</div>
                <div className="text-sm text-gray-medium">Good days</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Symptoms */}
        <div className="mb-6">
          <h3 className="font-semibold text-navy mb-4">Recent Symptoms</h3>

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
    </div>
  );
}
