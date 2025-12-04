import { Button } from "@/components/ui/button";
import { Home, BookOpen, TrendingUp, Settings, Heart } from "lucide-react";
import { useLocation } from "wouter";

export default function BottomNav() {
  const [location, setLocation] = useLocation();

  const tabs = [
    {
      path: "/",
      label: "Home",
      icon: Home,
    },
    {
      path: "/diary",
      label: "Diary",
      icon: BookOpen,
    },
    {
      path: "/symptoms",
      label: "Symptoms",
      icon: Heart,
    },
    {
      path: "/insights",
      label: "Insights",
      icon: TrendingUp,
    },
    {
      path: "/settings",
      label: "Settings",
      icon: Settings,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-sm bg-white border-t border-light">
      <div className="flex">
        {tabs.map((tab) => {
          const isActive = location === tab.path;
          const Icon = tab.icon;
          
          return (
            <Button
              key={tab.path}
              variant="ghost"
              onClick={() => setLocation(tab.path)}
              className={`flex-1 flex flex-col items-center py-3 space-y-1 ${
                isActive 
                  ? "text-[hsl(142,25%,64%)]" 
                  : "text-gray-medium hover:text-[hsl(142,25%,64%)]"
              }`}
            >
              <Icon size={20} />
              <span className="text-xs">{tab.label}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}
