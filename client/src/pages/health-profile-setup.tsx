import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Heart, ChevronLeft, ChevronRight, Check, X } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { HealthProfile } from "@shared/schema";

const COMMON_ALLERGENS = [
  "Gluten",
  "Dairy",
  "Eggs",
  "Soy",
  "Peanuts",
  "Tree Nuts",
  "Shellfish",
  "Fish",
  "Wheat",
  "Corn",
  "Sesame",
  "Sulfites",
];

const TRACKING_GOALS = [
  { id: "identifying_triggers", label: "Identifying food triggers", description: "Find which foods cause symptoms" },
  { id: "reducing_symptoms", label: "Reducing symptoms", description: "Track patterns to feel better" },
  { id: "advocating_with_doctor", label: "Advocating with my doctor", description: "Build evidence for medical visits" },
  { id: "elimination_diet", label: "Following an elimination diet", description: "Systematically test foods" },
  { id: "general_wellness", label: "General wellness tracking", description: "Monitor overall health" },
];

interface HealthProfileSetupProps {
  onComplete: () => void;
}

export default function HealthProfileSetup({ onComplete }: HealthProfileSetupProps) {
  const [step, setStep] = useState(1);
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>([]);
  const [customAllergies, setCustomAllergies] = useState("");
  const [healthHistory, setHealthHistory] = useState("");
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const { toast } = useToast();

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  const { data: existingProfile } = useQuery<HealthProfile>({
    queryKey: ["/api/health-profile"],
  });

  const hasExistingProfile = existingProfile?.id !== undefined;

  useEffect(() => {
    if (existingProfile && existingProfile.id) {
      setSelectedAllergies(existingProfile.knownAllergies || []);
      setCustomAllergies(existingProfile.customAllergies || "");
      setHealthHistory(existingProfile.healthHistory || "");
      setSelectedGoals(existingProfile.trackingGoals || []);
    }
  }, [existingProfile]);

  const saveProfileMutation = useMutation({
    mutationFn: async (data: {
      knownAllergies: string[];
      customAllergies: string;
      healthHistory: string;
      trackingGoals: string[];
      hasCompletedOnboarding: boolean;
    }) => {
      const method = hasExistingProfile ? "PATCH" : "POST";
      const response = await apiRequest(method, "/api/health-profile", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/health-profile"] });
      toast({
        title: "Profile saved!",
        description: "Your health profile has been created successfully.",
      });
      onComplete();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save your health profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const toggleAllergy = (allergy: string) => {
    setSelectedAllergies((prev) =>
      prev.includes(allergy)
        ? prev.filter((a) => a !== allergy)
        : [...prev, allergy]
    );
  };

  const toggleGoal = (goalId: string) => {
    setSelectedGoals((prev) =>
      prev.includes(goalId)
        ? prev.filter((g) => g !== goalId)
        : [...prev, goalId]
    );
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = () => {
    saveProfileMutation.mutate({
      knownAllergies: selectedAllergies,
      customAllergies,
      healthHistory,
      trackingGoals: selectedGoals,
      hasCompletedOnboarding: true,
    });
  };

  return (
    <div className="bg-white min-h-screen flex flex-col">
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center mb-3">
          <div className="w-8 h-8 sage rounded-full flex items-center justify-center mr-3">
            <Heart className="text-white" size={16} />
          </div>
          <div>
            <h1 className="font-semibold text-navy">Health Profile Setup</h1>
            <p className="text-sm text-gray-medium">Step {step} of {totalSteps}</p>
          </div>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <div className="flex-1 p-4 overflow-y-auto" style={{ backgroundColor: '#F8F9FA' }}>
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-navy mb-2">
                Let's personalize your health journey
              </h2>
              <p className="text-gray-medium">
                Tell us about any known food sensitivities or allergies
              </p>
            </div>

            <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <CardContent className="p-4">
                <h3 className="font-medium text-navy mb-4">Common Allergens</h3>
                <p className="text-sm text-gray-medium mb-4">
                  Select any foods you know cause issues for you
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {COMMON_ALLERGENS.map((allergy) => (
                    <button
                      key={allergy}
                      type="button"
                      onClick={() => toggleAllergy(allergy)}
                      className={`p-3 rounded-xl text-sm font-medium transition-all flex items-center justify-between ${
                        selectedAllergies.includes(allergy)
                          ? "sage text-white"
                          : "bg-gray-50 text-navy hover:bg-gray-100"
                      }`}
                      data-testid={`allergen-${allergy.toLowerCase().replace(' ', '-')}`}
                    >
                      <span>{allergy}</span>
                      {selectedAllergies.includes(allergy) && (
                        <Check size={16} />
                      )}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <CardContent className="p-4">
                <h3 className="font-medium text-navy mb-3">Other Sensitivities</h3>
                <Textarea
                  placeholder="e.g., nightshades, FODMAPs, specific fruits..."
                  value={customAllergies}
                  onChange={(e) => setCustomAllergies(e.target.value)}
                  className="min-h-[80px] border-light rounded-xl"
                  data-testid="input-custom-allergies"
                />
              </CardContent>
            </Card>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-navy mb-2">
                Your Health History
              </h2>
              <p className="text-gray-medium">
                Understanding your background helps us provide better insights
              </p>
            </div>

            <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <CardContent className="p-4">
                <h3 className="font-medium text-navy mb-3">
                  Any relevant health history?
                </h3>
                <p className="text-sm text-gray-medium mb-4">
                  Share any diagnosed conditions, unexplained symptoms from childhood, 
                  or patterns you've noticed. For example: "unexplained rashes as a child", 
                  "digestive issues after meals", "suspected leaky gut"
                </p>
                <Textarea
                  placeholder="Share any health background that might be relevant..."
                  value={healthHistory}
                  onChange={(e) => setHealthHistory(e.target.value)}
                  className="min-h-[180px] border-light rounded-xl"
                  data-testid="input-health-history"
                />
              </CardContent>
            </Card>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-navy mb-2">
                What are your goals?
              </h2>
              <p className="text-gray-medium">
                Select what you're hoping to achieve with FoodSense
              </p>
            </div>

            <div className="space-y-3">
              {TRACKING_GOALS.map((goal) => (
                <Card
                  key={goal.id}
                  className={`bg-white rounded-xl border shadow-sm cursor-pointer transition-all ${
                    selectedGoals.includes(goal.id)
                      ? "border-[hsl(142,25%,64%)] ring-2 ring-[hsl(142,25%,64%)] ring-opacity-20"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => toggleGoal(goal.id)}
                  data-testid={`goal-${goal.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-navy">{goal.label}</h3>
                        <p className="text-sm text-gray-medium">{goal.description}</p>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center ${
                          selectedGoals.includes(goal.id)
                            ? "sage text-white"
                            : "border-2 border-gray-300"
                        }`}
                      >
                        {selectedGoals.includes(goal.id) && <Check size={14} />}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-100 bg-white">
        <div className="flex space-x-3">
          {step > 1 && (
            <Button
              variant="outline"
              onClick={handleBack}
              className="flex-1 h-12 rounded-xl"
              data-testid="button-back"
            >
              <ChevronLeft size={16} className="mr-1" />
              Back
            </Button>
          )}
          {step < totalSteps ? (
            <Button
              onClick={handleNext}
              className="flex-1 h-12 sage text-white rounded-xl hover:sage-dark"
              data-testid="button-next"
            >
              Continue
              <ChevronRight size={16} className="ml-1" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={saveProfileMutation.isPending}
              className="flex-1 h-12 sage text-white rounded-xl hover:sage-dark"
              data-testid="button-save-profile"
            >
              {saveProfileMutation.isPending ? "Saving..." : "Save Profile"}
              {!saveProfileMutation.isPending && <Check size={16} className="ml-1" />}
            </Button>
          )}
        </div>
        <button
          onClick={onComplete}
          className="w-full mt-3 text-sm text-gray-medium hover:text-gray-600 py-2"
          data-testid="button-skip"
        >
          Skip for now
        </button>
      </div>
    </div>
  );
}
