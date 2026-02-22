import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { trackAppSessionStart } from "@/lib/analytics";
import { useEffect, useState } from "react";
import NotFound from "@/pages/not-found";
import Onboarding from "@/pages/onboarding";
import Home from "@/pages/home";
import Diary from "@/pages/diary";
import Symptoms from "@/pages/symptoms";
import Insights from "@/pages/insights";
import Settings from "@/pages/settings";
import History from "@/pages/history";
import HealthProfileSetup from "@/pages/health-profile-setup";
import BottomNav from "@/components/bottom-nav";
import type { HealthProfile } from "@shared/schema";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const [showHealthSetup, setShowHealthSetup] = useState<boolean | null>(null);
  const [profileLoadTimeout, setProfileLoadTimeout] = useState(false);

  const { data: healthProfile, isLoading: isLoadingProfile, isError: isProfileError } = useQuery<HealthProfile>({
    queryKey: ["/api/health-profile"],
    enabled: isAuthenticated,
    retry: 1,
  });

  useEffect(() => {
    if (healthProfile !== undefined) {
      setShowHealthSetup(!healthProfile.hasCompletedOnboarding);
    }
    if (isProfileError) {
      setShowHealthSetup(true);
    }
  }, [healthProfile, isProfileError]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setTimeout(() => {
      setProfileLoadTimeout(true);
    }, 5000);
    return () => clearTimeout(timer);
  }, [isAuthenticated]);

  useEffect(() => {
    if (profileLoadTimeout && showHealthSetup === null) {
      setShowHealthSetup(true);
    }
  }, [profileLoadTimeout, showHealthSetup]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="max-w-sm mx-auto bg-white min-h-screen relative">
        <Onboarding />
      </div>
    );
  }

  if ((isLoadingProfile || showHealthSetup === null) && !profileLoadTimeout) {
    return (
      <div className="max-w-sm mx-auto bg-white min-h-screen relative flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-[hsl(142,25%,64%)] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-gray-medium">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (showHealthSetup || showHealthSetup === null) {
    const handleComplete = () => {
      queryClient.invalidateQueries({ queryKey: ["/api/health-profile"] });
      setShowHealthSetup(false);
    };
    
    return (
      <div className="max-w-sm mx-auto bg-white min-h-screen relative">
        <HealthProfileSetup onComplete={handleComplete} />
      </div>
    );
  }

  // If authenticated and onboarding complete, show protected routes with bottom nav
  return (
    <div className="max-w-sm mx-auto bg-white min-h-screen relative">
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/home" component={Home} />
        <Route path="/diary" component={Diary} />
        <Route path="/symptoms" component={Symptoms} />
        <Route path="/insights" component={Insights} />
        <Route path="/settings" component={Settings} />
        <Route path="/history" component={History} />
        <Route component={NotFound} />
      </Switch>
      <BottomNav />
    </div>
  );
}

function App() {
  useEffect(() => {
    // Track app session start on initial load
    trackAppSessionStart();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <div className="mint-bg min-h-screen">
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
