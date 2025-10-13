import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { trackAppSessionStart } from "@/lib/analytics";
import { useEffect } from "react";
import NotFound from "@/pages/not-found";
import Onboarding from "@/pages/onboarding";
import Diary from "@/pages/diary";
import Symptoms from "@/pages/symptoms";
import Insights from "@/pages/insights";
import Settings from "@/pages/settings";
import History from "@/pages/history";
import BottomNav from "@/components/bottom-nav";
import { useLocation } from "wouter";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();
  const showBottomNav = !["/", "/onboarding"].includes(location);

  // If not authenticated or loading, show onboarding for all routes
  if (isLoading || !isAuthenticated) {
    return (
      <div className="max-w-sm mx-auto bg-white min-h-screen relative">
        <Onboarding />
      </div>
    );
  }

  // If authenticated, show protected routes
  return (
    <div className="max-w-sm mx-auto bg-white min-h-screen relative">
      <Switch>
        <Route path="/" component={Diary} />
        <Route path="/diary" component={Diary} />
        <Route path="/symptoms" component={Symptoms} />
        <Route path="/insights" component={Insights} />
        <Route path="/settings" component={Settings} />
        <Route path="/history" component={History} />
        <Route component={NotFound} />
      </Switch>
      {showBottomNav && <BottomNav />}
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
