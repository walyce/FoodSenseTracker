import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Leaf, User, Clock, Camera, Plus, History, Mic, MicOff } from "lucide-react";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { trackFeatureView, trackFoodLogged, trackLoggingStarted, inferMealType } from "@/lib/analytics";
import type { FoodEntry, User as UserType } from "@shared/schema";
import CameraCapture from "@/components/camera-capture";
import FeelingSelector from "@/components/feeling-selector";
import EntryCard from "@/components/entry-card";
import { useLocation } from "wouter";

export default function Diary() {
  const [description, setDescription] = useState("");
  const [feeling, setFeeling] = useState<"good" | "neutral" | "bad">("good");
  const [photoUrl, setPhotoUrl] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    return now.toISOString().split('T')[0]; // YYYY-MM-DD format
  });
  const [selectedTime, setSelectedTime] = useState(() => {
    const now = new Date();
    return now.toTimeString().slice(0, 5); // HH:MM format
  });
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const loggingStartedTracked = useRef(false);
  
  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    hasSupport: hasVoiceSupport,
    error: voiceError,
  } = useSpeechRecognition();

  useEffect(() => {
    // Track feature view on mount
    trackFeatureView("Food_Diary");
  }, []);

  useEffect(() => {
    if (transcript) {
      setDescription((prev) => {
        const trimmedPrev = prev.trim();
        if (trimmedPrev) {
          return `${trimmedPrev} ${transcript}`;
        }
        return transcript;
      });
      handleLoggingStarted();
    }
  }, [transcript]);

  useEffect(() => {
    if (voiceError) {
      toast({
        title: "Voice Input Error",
        description: voiceError,
        variant: "destructive",
      });
    }
  }, [voiceError, toast]);

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const { data: user } = useQuery<UserType>({
    queryKey: ["/api/user"],
  });

  const { data: foodEntries = [], isLoading } = useQuery<FoodEntry[]>({
    queryKey: ["/api/food-entries"],
  });

  const createEntryMutation = useMutation({
    mutationFn: async (data: { description: string; feeling: string; photoUrl?: string; timestamp?: string }) => {
      const response = await apiRequest("POST", "/api/food-entries", data);
      return response.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/food-entries"] });
      
      // Track food logged event for GA4
      const timestamp = variables.timestamp ? new Date(variables.timestamp) : new Date();
      const mealType = inferMealType(timestamp);
      trackFoodLogged(variables.description, mealType);
      
      setDescription("");
      setPhotoUrl("");
      setFeeling("good");
      loggingStartedTracked.current = false; // Reset for next entry
      
      // Reset to current date/time
      const now = new Date();
      setSelectedDate(now.toISOString().split('T')[0]);
      setSelectedTime(now.toTimeString().slice(0, 5));
      toast({
        title: "Food entry logged!",
        description: "Your meal has been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save your food entry. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleLoggingStarted = () => {
    if (!loggingStartedTracked.current) {
      trackLoggingStarted();
      loggingStartedTracked.current = true;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    // Combine selected date and time into ISO timestamp
    const timestamp = new Date(`${selectedDate}T${selectedTime}`).toISOString();

    createEntryMutation.mutate({
      description,
      feeling,
      photoUrl: photoUrl || undefined,
      timestamp,
    });
  };


  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-light">
        <div className="flex items-center">
          <div className="w-8 h-8 sage rounded-full flex items-center justify-center mr-3">
            <Leaf className="text-white text-sm" size={16} />
          </div>
          <div>
            <h1 className="font-semibold text-navy">Food Diary</h1>
            <p className="text-sm text-gray-medium">Record what you eat</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setLocation('/history?filter=food')}
          className="text-[hsl(142,25%,64%)] hover:bg-green-50 px-3 py-1 rounded-lg text-sm font-medium"
        >
          <History size={16} className="mr-1" />
          View All Logs
        </Button>
      </div>

      <div className="p-4" style={{ backgroundColor: '#F8F9FA' }}>
        {/* Date & Time Selector */}
        <Card className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
          <CardContent className="p-4">
            <div className="flex items-center mb-3">
              <Clock className="text-[hsl(142,25%,64%)] mr-2" size={16} />
              <span className="font-medium text-navy">When did you eat this?</span>
            </div>
            <div className="flex space-x-3">
              <div className="flex-1">
                <Label className="block text-sm text-gray-medium mb-2">Date</Label>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full p-3 border border-light rounded-xl focus:border-[hsl(142,25%,64%)] focus:outline-none"
                  data-testid="input-date"
                />
              </div>
              <div className="flex-1">
                <Label className="block text-sm text-gray-medium mb-2">Time</Label>
                <Input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full p-3 border border-light rounded-xl focus:border-[hsl(142,25%,64%)] focus:outline-none"
                  data-testid="input-time"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Camera Capture */}
        <Card className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
          <CardContent className="p-6 text-center">
            <CameraCapture onPhotoCapture={setPhotoUrl} photoUrl={photoUrl} />
            {!photoUrl && (
              <>
                <h2 className="font-semibold text-navy mb-2">Capture your meal</h2>
                <p className="text-gray-medium">Take a photo to log what you're eating</p>
              </>
            )}
            {photoUrl && (
              <>
                <h2 className="font-semibold text-navy mb-2">Your meal photo</h2>
                <p className="text-gray-medium">Tap the X to remove and retake</p>
              </>
            )}
          </CardContent>
        </Card>

        {/* Food Entry Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* What are you eating section */}
          <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <CardContent className="p-4">
              <Label className="block font-medium text-navy mb-3">What are you eating?</Label>
              <div className="relative">
                <Input
                  type="text"
                  placeholder={isListening ? "Listening..." : "e.g., Grilled chicken salad"}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onFocus={handleLoggingStarted}
                  className={`w-full p-4 pr-14 border rounded-xl focus:outline-none transition-colors ${
                    isListening 
                      ? "border-red-400 bg-red-50" 
                      : "border-light focus:border-[hsl(142,25%,64%)]"
                  }`}
                  required
                  data-testid="input-description"
                />
                {hasVoiceSupport && (
                  <button
                    type="button"
                    onClick={handleMicToggle}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full transition-all ${
                      isListening
                        ? "bg-red-500 text-white animate-pulse"
                        : "bg-gray-100 text-gray-600 hover:bg-[hsl(142,25%,64%)] hover:text-white"
                    }`}
                    data-testid="button-voice-input"
                    aria-label={isListening ? "Stop listening" : "Start voice input"}
                  >
                    {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                  </button>
                )}
              </div>
              {isListening && (
                <p className="text-sm text-red-500 mt-2 flex items-center">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
                  Listening... Speak now
                </p>
              )}
            </CardContent>
          </Card>

          {/* Feeling Assessment section */}
          <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <CardContent className="p-4">
              <Label className="block font-medium text-navy mb-4">How are you feeling after eating?</Label>
              <FeelingSelector value={feeling} onChange={setFeeling} />
            </CardContent>
          </Card>

          <Button
            type="submit"
            disabled={createEntryMutation.isPending || !description.trim()}
            className="w-full sage text-white font-medium py-4 rounded-xl h-14 hover:sage-dark disabled:opacity-50"
            data-testid="button-submit"
          >
            {createEntryMutation.isPending ? "Saving..." : "Log Entry"}
          </Button>
        </form>

        {/* Recent Entries */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-navy">Recent entries</h3>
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

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-gray-100 rounded-xl p-4 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : foodEntries.length === 0 ? (
            <Card className="border border-light rounded-xl">
              <CardContent className="p-6 text-center">
                <p className="text-gray-medium">No entries yet. Start by logging your first meal!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {foodEntries.slice(0, 5).map((entry) => (
                <EntryCard key={entry.id} entry={entry} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Action Button */}
      <Button
        size="icon"
        className="fixed bottom-20 right-6 w-14 h-14 sage rounded-full shadow-lg hover:sage-dark"
      >
        <Camera className="text-white text-xl" size={24} />
      </Button>
    </div>
  );
}
