import { Button } from "@/components/ui/button";
import { Smile, Meh, Frown } from "lucide-react";

interface FeelingSelectorProps {
  value: "great" | "okay" | "tired";
  onChange: (feeling: "great" | "okay" | "tired") => void;
}

export default function FeelingSelector({ value, onChange }: FeelingSelectorProps) {
  const feelings = [
    {
      value: "great" as const,
      label: "Great",
      icon: Smile,
      color: "sage",
    },
    {
      value: "okay" as const,
      label: "Okay",
      icon: Meh,
      color: "gray-light",
    },
    {
      value: "tired" as const,
      label: "Tired",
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
          <Button
            key={feeling.value}
            type="button"
            variant="ghost"
            onClick={() => onChange(feeling.value)}
            className="flex flex-col items-center space-y-2 p-2"
          >
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                isSelected
                  ? "sage"
                  : "bg-gray-300"
              }`}
            >
              <Icon className="text-white" size={20} />
            </div>
            <span
              className={`text-sm font-medium ${
                isSelected ? "text-navy" : "text-gray-medium"
              }`}
            >
              {feeling.label}
            </span>
          </Button>
        );
      })}
    </div>
  );
}
