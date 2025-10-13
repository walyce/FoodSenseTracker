import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Settings as SettingsIcon, Leaf, Bell, Shield, User, Accessibility, HelpCircle, LogOut } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { trackFeatureView } from "@/lib/analytics";
import type { User as UserType, UserSettings } from "@shared/schema";

export default function Settings() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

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
