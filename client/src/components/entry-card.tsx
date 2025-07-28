import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Utensils, Smile, Meh, Frown } from "lucide-react";
import type { FoodEntry } from "@shared/schema";

interface EntryCardProps {
  entry: FoodEntry;
}

export default function EntryCard({ entry }: EntryCardProps) {
  const feelingConfig = {
    great: {
      icon: Smile,
      color: "bg-[hsl(142,25%,64%)]",
      textColor: "text-[hsl(142,25%,64%)]",
    },
    okay: {
      icon: Meh,
      color: "bg-gray-light",
      textColor: "text-gray-medium",
    },
    tired: {
      icon: Frown,
      color: "bg-red-500",
      textColor: "text-red-500",
    },
  };

  const config = feelingConfig[entry.feeling as keyof typeof feelingConfig];
  const Icon = config.icon;

  const formatTime = (timestamp: string | Date) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getMealTypeIcon = () => {
    return <Utensils className={config.textColor} size={18} />;
  };

  return (
    <Card className="border border-light rounded-xl hover:shadow-md transition-shadow">
      <CardContent className="p-4 flex items-center">
        <div className="mr-4">
          {getMealTypeIcon()}
        </div>
        
        <div className="flex-1">
          <h4 className="font-medium text-navy capitalize">{entry.description}</h4>
          <div className="flex items-center space-x-2 mt-1">
            <p className="text-sm text-gray-medium">
              {formatTime(entry.timestamp!)}
            </p>
            {entry.mealType && (
              <>
                <span className="text-gray-300">•</span>
                <Badge variant="outline" className="text-xs capitalize">
                  {entry.mealType}
                </Badge>
              </>
            )}
          </div>
        </div>
        
        <div className={`w-6 h-6 ${config.color} rounded-full flex items-center justify-center`}>
          <Icon className="text-white" size={12} />
        </div>
      </CardContent>
    </Card>
  );
}
