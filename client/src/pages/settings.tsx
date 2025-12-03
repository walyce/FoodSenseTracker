import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Settings as SettingsIcon, Leaf, Bell, Shield, User, Accessibility, HelpCircle, LogOut, Heart, ChevronRight, X, Check } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { trackFeatureView } from "@/lib/analytics";
import type { User as UserType, UserSettings, HealthProfile } from "@shared/schema";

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

export default function Settings() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [editingHealthProfile, setEditingHealthProfile] = useState(false);
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>([]);
  const [customAllergies, setCustomAllergies] = useState("");
  const [healthHistory, setHealthHistory] = useState("");

  useEffect(() => {
    // Track feature view on mount
    trackFeatureView("Settings");
  }, []);

  const { data: user } = useQuery<UserType>({
    queryKey: ["/api/auth/user"],
  });

  const { data: settings } = useQuery<UserSettings>({
    queryKey: ["/api/user/settings"],
  });

  const { data: healthProfile } = useQuery<HealthProfile>({
    queryKey: ["/api/health-profile"],
  });

  useEffect(() => {
    if (healthProfile) {
      setSelectedAllergies(healthProfile.knownAllergies || []);
      setCustomAllergies(healthProfile.customAllergies || "");
      setHealthHistory(healthProfile.healthHistory || "");
    }
  }, [healthProfile]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: Partial<UserSettings>) => {
      const response = await apiRequest("PATCH", "/api/user/settings", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/settings"] });
      toast({
        title: "Settings updated",
        description: "Your preferences have been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleToggle = (key: keyof UserSettings, value: boolean) => {
    updateSettingsMutation.mutate({ [key]: value });
  };

  const updateHealthProfileMutation = useMutation({
    mutationFn: async (data: Partial<HealthProfile>) => {
      const response = await apiRequest("PATCH", "/api/health-profile", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/health-profile"] });
      setEditingHealthProfile(false);
      toast({
        title: "Health profile updated",
        description: "Your health information has been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update health profile. Please try again.",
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

  const handleSaveHealthProfile = () => {
    updateHealthProfileMutation.mutate({
      knownAllergies: selectedAllergies,
      customAllergies,
      healthHistory,
      trackingGoals: healthProfile?.trackingGoals || [],
      hasCompletedOnboarding: healthProfile?.hasCompletedOnboarding ?? true,
    });
  };

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-light">
        <div className="flex items-center">
          <div className="w-8 h-8 sage rounded-full flex items-center justify-center mr-3">
            <SettingsIcon className="text-white text-sm" size={16} />
          </div>
          <div>
            <h1 className="font-semibold text-navy">Settings</h1>
            <p className="text-sm text-gray-medium">Manage your preferences</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="sm"
          className="text-[hsl(142,25%,64%)] hover:bg-green-50 px-3 py-1 rounded-lg text-sm font-medium"
        >
          <HelpCircle size={16} className="mr-1" />
          Help
        </Button>
      </div>

      <div className="p-4">
        {/* Profile Section */}
        {user && (
          <div className="flex items-center mb-8">
            <img 
              src={user.profileImageUrl || "https://images.unsplash.com/photo-1494790108755-2616b612b830?w=150&h=150&fit=crop&crop=face"}
              alt={`Profile photo`}
              className="w-16 h-16 rounded-full mr-4 object-cover"
            />
            <div>
              <h3 className="font-semibold text-navy">
                {user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.email || 'User'}
              </h3>
              <p className="text-sm text-gray-medium">{user.email}</p>
              <Button variant="link" className="text-sm text-[hsl(142,25%,64%)] font-medium p-0 h-auto">
                Edit Profile
              </Button>
            </div>
          </div>
        )}

        {/* Health Profile Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <Heart className="text-[hsl(142,25%,64%)] mr-3" size={20} />
              <h3 className="font-semibold text-navy">Health Profile</h3>
            </div>
            {!editingHealthProfile && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditingHealthProfile(true)}
                className="text-[hsl(142,25%,64%)] hover:bg-green-50 text-sm"
                data-testid="button-edit-health-profile"
              >
                Edit
                <ChevronRight size={16} className="ml-1" />
              </Button>
            )}
          </div>
          <p className="text-sm text-gray-medium mb-4">Your known allergies and health background</p>

          {editingHealthProfile ? (
            <Card className="bg-gray-50 rounded-xl border border-gray-200">
              <CardContent className="p-4 space-y-4">
                <div>
                  <h4 className="font-medium text-navy mb-3">Known Allergies</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {COMMON_ALLERGENS.map((allergy) => (
                      <button
                        key={allergy}
                        type="button"
                        onClick={() => toggleAllergy(allergy)}
                        className={`p-2 rounded-lg text-xs font-medium transition-all ${
                          selectedAllergies.includes(allergy)
                            ? "sage text-white"
                            : "bg-white text-navy border border-gray-200 hover:border-gray-300"
                        }`}
                        data-testid={`setting-allergen-${allergy.toLowerCase().replace(' ', '-')}`}
                      >
                        {allergy}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-navy mb-2">Other Sensitivities</h4>
                  <Textarea
                    placeholder="e.g., nightshades, FODMAPs..."
                    value={customAllergies}
                    onChange={(e) => setCustomAllergies(e.target.value)}
                    className="min-h-[60px] border-gray-200 rounded-lg text-sm"
                    data-testid="setting-custom-allergies"
                  />
                </div>

                <div>
                  <h4 className="font-medium text-navy mb-2">Health History</h4>
                  <Textarea
                    placeholder="Diagnosed conditions, unexplained symptoms..."
                    value={healthHistory}
                    onChange={(e) => setHealthHistory(e.target.value)}
                    className="min-h-[80px] border-gray-200 rounded-lg text-sm"
                    data-testid="setting-health-history"
                  />
                </div>

                <div className="flex space-x-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (healthProfile) {
                        setSelectedAllergies(healthProfile.knownAllergies || []);
                        setCustomAllergies(healthProfile.customAllergies || "");
                        setHealthHistory(healthProfile.healthHistory || "");
                      }
                      setEditingHealthProfile(false);
                    }}
                    className="flex-1"
                    data-testid="button-cancel-health-profile"
                  >
                    <X size={16} className="mr-1" />
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSaveHealthProfile}
                    disabled={updateHealthProfileMutation.isPending}
                    className="flex-1 sage text-white hover:sage-dark"
                    data-testid="button-save-health-profile"
                  >
                    {updateHealthProfileMutation.isPending ? "Saving..." : (
                      <>
                        <Check size={16} className="mr-1" />
                        Save
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {healthProfile && (healthProfile.knownAllergies?.length || healthProfile.customAllergies) ? (
                <div className="p-3 bg-gray-50 rounded-xl">
                  <div className="text-sm font-medium text-navy mb-2">Allergies & Sensitivities</div>
                  <div className="flex flex-wrap gap-2">
                    {healthProfile.knownAllergies?.map((allergy) => (
                      <span
                        key={allergy}
                        className="px-2 py-1 bg-[hsl(142,25%,64%)]/20 text-[hsl(142,25%,54%)] rounded-full text-xs font-medium"
                      >
                        {allergy}
                      </span>
                    ))}
                    {healthProfile.customAllergies && (
                      <span className="px-2 py-1 bg-gray-200 text-gray-600 rounded-full text-xs font-medium">
                        + Other
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-gray-50 rounded-xl text-center">
                  <p className="text-sm text-gray-medium">No allergies or sensitivities recorded</p>
                  <Button
                    variant="link"
                    onClick={() => setEditingHealthProfile(true)}
                    className="text-sm text-[hsl(142,25%,64%)] font-medium"
                  >
                    Add your health info
                  </Button>
                </div>
              )}

              {healthProfile?.healthHistory && (
                <div className="p-3 bg-gray-50 rounded-xl">
                  <div className="text-sm font-medium text-navy mb-1">Health History</div>
                  <p className="text-sm text-gray-medium line-clamp-2">{healthProfile.healthHistory}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Notifications Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Bell className="text-[hsl(142,25%,64%)] mr-3" size={20} />
            <h3 className="font-semibold text-navy">Notifications</h3>
          </div>
          <p className="text-sm text-gray-medium mb-4">Manage your app reminders</p>

          {settings && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-navy">Meal reminders</span>
                <Switch
                  checked={settings.mealReminders}
                  onCheckedChange={(checked) => handleToggle("mealReminders", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-navy">Symptom check-ins</span>
                <Switch
                  checked={settings.symptomCheckins}
                  onCheckedChange={(checked) => handleToggle("symptomCheckins", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-navy">Insights updates</span>
                <Switch
                  checked={settings.insightsUpdates}
                  onCheckedChange={(checked) => handleToggle("insightsUpdates", checked)}
                />
              </div>
            </div>
          )}
        </div>

        {/* Privacy & Data Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Shield className="text-[hsl(142,25%,64%)] mr-3" size={20} />
            <h3 className="font-semibold text-navy">Privacy & Data</h3>
          </div>
          <p className="text-sm text-gray-medium mb-4">Export and manage your personal information</p>

          <div className="space-y-3">
            <Button variant="ghost" className="w-full text-left p-3 justify-start hover:bg-gray-50 rounded-xl">
              <div>
                <div className="font-medium text-navy">Export my data</div>
                <div className="text-sm text-gray-medium">Download all your food logs</div>
              </div>
            </Button>

            <Button variant="ghost" className="w-full text-left p-3 justify-start hover:bg-gray-50 rounded-xl">
              <div>
                <div className="font-medium text-navy">Delete activity logs</div>
                <div className="text-sm text-gray-medium">Remove specific entries</div>
              </div>
            </Button>

            {settings && (
              <div className="flex items-center justify-between p-3">
                <div>
                  <div className="font-medium text-navy">Anonymous analytics</div>
                  <div className="text-sm text-gray-medium">Help improve the app</div>
                </div>
                <Switch
                  checked={settings.anonymousAnalytics}
                  onCheckedChange={(checked) => handleToggle("anonymousAnalytics", checked)}
                />
              </div>
            )}
          </div>
        </div>

        {/* Account Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <User className="text-[hsl(142,25%,64%)] mr-3" size={20} />
            <h3 className="font-semibold text-navy">Account</h3>
          </div>
          <p className="text-sm text-gray-medium mb-4">Manage your account settings</p>

          <div className="space-y-3">
            <Button variant="ghost" className="w-full text-left p-3 justify-start hover:bg-gray-50 rounded-xl">
              <div>
                <div className="font-medium text-navy">Change password</div>
                <div className="text-sm text-gray-medium">Update your security</div>
              </div>
            </Button>

            <Button variant="ghost" className="w-full text-left p-3 justify-start hover:bg-gray-50 rounded-xl">
              <div>
                <div className="font-medium text-navy">Email preferences</div>
                <div className="text-sm text-gray-medium">Newsletter and updates</div>
              </div>
            </Button>

            <Button 
              variant="ghost" 
              onClick={() => window.location.href = '/api/logout'}
              className="w-full text-left p-3 justify-start hover:bg-gray-50 rounded-xl"
            >
              <div className="flex items-center">
                <LogOut className="mr-3 text-[hsl(142,25%,64%)]" size={20} />
                <div>
                  <div className="font-medium text-navy">Sign out</div>
                  <div className="text-sm text-gray-medium">Log out of your account</div>
                </div>
              </div>
            </Button>
          </div>
        </div>

        {/* Accessibility Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Accessibility className="text-[hsl(142,25%,64%)] mr-3" size={20} />
            <h3 className="font-semibold text-navy">Accessibility</h3>
          </div>
          <p className="text-sm text-gray-medium mb-4">Tools to enhance your experience</p>

          <div className="space-y-3">
            {settings && (
              <div className="flex items-center justify-between p-3">
                <div>
                  <div className="font-medium text-navy">Voice-to-text</div>
                  <div className="text-sm text-gray-medium">Speak to log your meals</div>
                </div>
                <Switch
                  checked={settings.voiceToText}
                  onCheckedChange={(checked) => handleToggle("voiceToText", checked)}
                />
              </div>
            )}

            <Button variant="ghost" className="w-full text-left p-3 justify-start hover:bg-gray-50 rounded-xl">
              <div>
                <div className="font-medium text-navy">Large text</div>
                <div className="text-sm text-gray-medium">Increase font size</div>
              </div>
            </Button>

            <Button variant="ghost" className="w-full text-left p-3 justify-start hover:bg-gray-50 rounded-xl">
              <div>
                <div className="font-medium text-navy">Screen reader support</div>
                <div className="text-sm text-gray-medium">Enhance navigation</div>
              </div>
            </Button>
          </div>
        </div>

        {/* Support Links */}
        <div className="space-y-3 mb-6">
          <Button variant="ghost" className="w-full text-left p-3 justify-start hover:bg-gray-50 rounded-xl">
            <div className="font-medium text-navy">Terms of Service</div>
          </Button>

          <Button variant="ghost" className="w-full text-left p-3 justify-start hover:bg-gray-50 rounded-xl">
            <div className="font-medium text-navy">Privacy Policy</div>
          </Button>

          <Button variant="ghost" className="w-full text-left p-3 justify-start hover:bg-gray-50 rounded-xl">
            <div className="font-medium text-navy">Contact Support</div>
          </Button>

          <div className="text-center text-sm text-gray-medium pt-4">
            FoodSense v1.0
          </div>
        </div>
      </div>
    </div>
  );
}
