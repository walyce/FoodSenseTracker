import { Card, CardContent } from "@/components/ui/card";
import { Leaf, Activity, TrendingUp, Settings, Clock } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { trackFeatureView } from "@/lib/analytics";
import type { User } from "@shared/schema";

const navItems = [
  {
    title: "Food Diary",
    description: "Record what you eat",
    icon: Leaf,
    href: "/diary",
    color: "bg-[hsl(142,25%,64%)]",
  },
  {
    title: "Symptoms",
    description: "Log how you feel",
    icon: Activity,
    href: "/symptoms",
    color: "bg-[hsl(142,25%,64%)]",
  },
  {
    title: "Insights",
    description: "Track your food patterns",
    icon: TrendingUp,
    href: "/insights",
    color: "bg-[hsl(142,25%,64%)]",
  },
  {
    title: "History",
    description: "View all entries",
    icon: Clock,
    href: "/history",
    color: "bg-[hsl(142,25%,64%)]",
  },
  {
    title: "Settings",
    description: "Manage your profile",
    icon: Settings,
    href: "/settings",
    color: "bg-gray-500",
  },
];

export default function Home() {
  const { data: user } = useQuery<User>({
    queryKey: ["/api/auth/user"],
  });

  useEffect(() => {
    trackFeatureView("Home");
  }, []);

  const firstName = user?.firstName || "there";

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Header */}
      <div className="p-6 border-b border-light">
        <div className="flex items-center mb-2">
          <div className="w-10 h-10 sage rounded-full flex items-center justify-center mr-3">
            <Leaf className="text-white" size={20} />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-navy">FoodSense</h1>
          </div>
        </div>
        <p className="text-gray-medium mt-3">
          Hi {firstName}! What would you like to do today?
        </p>
      </div>

      {/* Navigation Cards */}
      <div className="p-4" style={{ backgroundColor: '#F8F9FA' }}>
        <div className="space-y-3">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Card 
                className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                data-testid={`card-nav-${item.title.toLowerCase().replace(' ', '-')}`}
              >
                <CardContent className="p-4 flex items-center">
                  <div className={`w-12 h-12 ${item.color} rounded-xl flex items-center justify-center mr-4`}>
                    <item.icon className="text-white" size={24} />
                  </div>
                  <div className="flex-1">
                    <h2 className="font-semibold text-navy">{item.title}</h2>
                    <p className="text-sm text-gray-medium">{item.description}</p>
                  </div>
                  <div className="text-gray-300">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M7.5 5L12.5 10L7.5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Quick tip */}
        <Card className="mt-6 bg-gradient-to-r from-[hsl(142,25%,64%)] to-[hsl(142,30%,55%)] rounded-xl border-0 shadow-sm">
          <CardContent className="p-4">
            <p className="text-white font-medium mb-1">Quick Tip</p>
            <p className="text-white/90 text-sm">
              Log your meals and symptoms regularly to help identify patterns and potential food sensitivities.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
