import { Button } from "@/components/ui/button";
import { Smile, Meh, Frown } from "lucide-react";

interface FeelingSelectorProps {
  value: "good" | "neutral" | "bad";
  onChange: (feeling: "good" | "neutral" | "bad") => void;
}

export default function FeelingSelector({ value, onChange }: FeelingSelectorProps) {
  const feelings = [
    {
      value: "good" as const,
      label: "Good",
      icon: Smile,
      color: "sage",
    },
    {
      value: "neutral" as const,
      label: "Neutral",
      icon: Meh,
      color: "gray-light",
    },
    {
      value: "bad" as const,
      label: "Bad",
      icon: Frown,
      color: "gray-light",
    },
  ];

  return (
    <div className="flex justify-center space-x-6">
      {feelings.map((feeling) => {
        const Icon = feeling.icon;
        const isSelected = value === feeling.value;
        
        return (
          <div
            key={feeling.value}
            className="flex flex-col items-center space-y-2"
          >
            <Button
              type="button"
              variant="ghost"
              onClick={() => onChange(feeling.value)}
              className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors p-0 ${
                isSelected
                  ? "sage"
                  : "bg-gray-300"
              }`}
            >
              <Icon className="text-white" size={20} />
            </Button>
            <span
              className={`text-sm font-medium ${
                isSelected ? "text-navy" : "text-gray-medium"
              }`}
            >
              {feeling.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
