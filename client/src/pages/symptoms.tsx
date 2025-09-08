import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, HelpCircle, Plus, Calendar, Clock, History, Eye } from "lucide-react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import SymptomGrid from "@/components/symptom-grid";
import type { Symptom } from "@shared/schema";

export default function Symptoms() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { toast } = useToast();

  const { data: symptoms = [] } = useQuery<Symptom[]>({
    queryKey: ["/api/symptoms"],
  });

  const createSymptomMutation = useMutation({
    mutationFn: async (data: { name: string; severity: number; notes?: string; timestamp?: string }) => {
      const response = await apiRequest("POST", "/api/symptoms", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/symptoms"] });
      toast({
        title: "Symptom logged!",
        description: "Your symptom has been recorded successfully.",
      });
      // Scroll to Recent Entries section after logging
      setTimeout(() => {
        const recentEntriesSection = document.getElementById('recent-entries');
        if (recentEntriesSection) {
          recentEntriesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to log symptom. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSymptomSelect = (symptomName: string, severity: number) => {
    createSymptomMutation.mutate({
      name: symptomName,
      severity,
      notes: `Logged via symptoms screen`,
      timestamp: showDatePicker ? selectedDate.toISOString() : undefined,
    });
  };

  const formatDateTime = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getCurrentDateTime = () => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    }) + " • " + new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-light">
        <div className="flex items-center">
          <div className="w-8 h-8 sage rounded-full flex items-center justify-center mr-3">
            <Heart className="text-white text-sm" size={16} />
          </div>
          <div>
            <h1 className="font-semibold text-navy">Log Symptoms</h1>
            <p className="text-sm text-gray-medium">
              {showDatePicker ? formatDateTime(selectedDate) : getCurrentDateTime()}
            </p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setLocation('/history?filter=symptoms')}
          className="text-[hsl(142,25%,64%)] hover:bg-green-50 px-3 py-1 rounded-lg text-sm font-medium"
        >
          <Eye size={16} className="mr-1" />
          View History
        </Button>
      </div>

      <div className="p-4" style={{ backgroundColor: '#F8F9FA' }}>
        {/* Date & Time Selector */}
        <Card className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center">
                <Clock className="text-[hsl(142,25%,64%)] mr-2" size={16} />
                <span className="font-medium text-navy">When did this occur?</span>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setShowDatePicker(!showDatePicker)}
                className="text-[hsl(142,25%,64%)] hover:bg-green-50 px-2 py-1 text-sm"
              >
                <Calendar size={14} className="mr-1" />
                {showDatePicker ? "Now" : "Past"}
              </Button>
            </div>
            
            {showDatePicker && (
              <div>
                <div className="flex space-x-3 mb-3">
                  <div className="flex-1">
                    <label className="block text-sm text-gray-medium mb-2">Date</label>
                    <input
                      type="date"
                      value={selectedDate.toISOString().split('T')[0]}
                      onChange={(e) => setSelectedDate(new Date(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[hsl(142,25%,64%)] focus:border-transparent"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm text-gray-medium mb-2">Time</label>
                    <input
                      type="time"
                      value={selectedDate.toTimeString().slice(0, 5)}
                      onChange={(e) => {
                        const [hours, minutes] = e.target.value.split(':');
                        const newDate = new Date(selectedDate);
                        newDate.setHours(parseInt(hours), parseInt(minutes));
                        setSelectedDate(newDate);
                      }}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[hsl(142,25%,64%)] focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            )}
            
            {!showDatePicker && (
              <p className="text-sm text-gray-medium">
                Logging for {getCurrentDateTime()}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Legacy Date/Time Picker (keeping for reference) */}
        {false && showDatePicker && (
          <div className="mb-6">
            <Card className="border border-[hsl(142,25%,64%)] rounded-xl">
              <CardContent className="p-4">
                <div className="flex items-center mb-3">
                  <Clock className="text-[hsl(142,25%,64%)] mr-2" size={16} />
                  <span className="font-medium text-navy">When did this occur?</span>
                </div>
                <div className="space-y-3">
                  <input
                    type="datetime-local"
                    value={selectedDate.toISOString().slice(0, 16)}
                    onChange={(e) => setSelectedDate(new Date(e.target.value))}
                    className="w-full p-3 border border-light rounded-lg focus:border-[hsl(142,25%,64%)] focus:outline-none"
                    max={new Date().toISOString().slice(0, 16)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Search */}
        <div className="mb-6">
          <Input
            type="text"
            placeholder="Search symptoms..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-4 border border-light rounded-xl focus:border-[hsl(142,25%,64%)] focus:outline-none"
          />
        </div>

        {/* Common Symptoms */}
        <div className="mb-8">
          <h3 className="font-semibold text-navy mb-6">Common symptoms</h3>
          <SymptomGrid 
            onSymptomSelect={handleSymptomSelect}
            searchTerm={searchTerm}
            isLoading={createSymptomMutation.isPending}
          />
        </div>

        {/* Recent Entries */}
        <div className="mb-8" id="recent-entries">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-navy">Recent Entries</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/history")}
              className="text-[hsl(142,25%,64%)] hover:text-[hsl(142,25%,54%)]"
            >
              <History size={16} className="mr-1" />
              View All
            </Button>
          </div>

          {symptoms.length === 0 ? (
            <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <CardContent className="p-6 text-center">
                <p className="text-gray-medium">No symptoms logged yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {symptoms.slice(0, 5).map((symptom) => {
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
                    <CardContent className="flex items-center justify-between p-4">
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

        {/* Add Custom Symptom */}
        <Button
          variant="outline"
          className="w-full p-4 border-2 border-dashed border-light rounded-xl text-gray-medium hover:border-[hsl(142,25%,64%)] hover:text-[hsl(142,25%,64%)] transition-colors mb-20"
        >
          <Plus className="mr-2" size={20} />
          Add custom symptom
        </Button>
      </div>
    </div>
  );
}
