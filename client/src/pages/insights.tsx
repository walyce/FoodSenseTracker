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
      (entry) => entry.feeling === "great"
    ).length;

    const totalDays = Math.max(recentEntries.length, 1);
    const goodDaysPercentage = Math.round((goodDays / totalDays) * 100);

    return {
      mealsLogged: recentEntries.length,
      triggerAlerts: highSeveritySymptoms.length,
      goodDaysPercentage,
    };
  };

  const stats = getWeeklyStats();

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
            {/* Potential Trigger */}
            <Card className="bg-orange-50 border border-orange-200 rounded-xl">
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
                <h4 className="font-semibold text-navy mb-1">Dairy & Fatigue Connection</h4>
                <p className="text-sm text-gray-medium mb-3">
                  Symptoms spiked after dairy meals 3x this week. You reported feeling tired within 2-4 hours.
                </p>
                <div className="flex items-center space-x-4 text-sm">
                  <Badge variant="outline" className="text-orange-600 border-orange-300">
                    3 occurrences
                  </Badge>
                  <span className="text-gray-medium">2-4h delay</span>
                </div>
              </CardContent>
            </Card>

            {/* Positive Pattern */}
            <Card className="bg-green-50 border border-green-200 rounded-xl">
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
                <h4 className="font-semibold text-navy mb-1">Green Vegetables Boost Energy</h4>
                <p className="text-sm text-gray-medium mb-3">
                  You consistently feel great after meals with leafy greens. 5 positive entries this week.
                </p>
                <div className="flex items-center space-x-4 text-sm">
                  <Badge variant="outline" className="text-green-600 border-green-300">
                    5 positive meals
                  </Badge>
                  <Badge variant="outline" className="text-green-600 border-green-300">
                    Energy boost
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Investigating */}
            <Card className="bg-gray-50 border border-gray-200 rounded-xl">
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
                <h4 className="font-semibold text-navy mb-1">Gluten Sensitivity</h4>
                <p className="text-sm text-gray-medium mb-3">
                  Mixed results with wheat products. Need more data to confirm correlation.
                </p>
                <div className="flex items-center space-x-4 text-sm">
                  <Badge variant="outline" className="text-gray-600 border-gray-300">
                    2 occurrences
                  </Badge>
                  <Badge variant="outline" className="text-blue-600 border-blue-300">
                    Needs more data
                  </Badge>
                </div>
              </CardContent>
            </Card>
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
