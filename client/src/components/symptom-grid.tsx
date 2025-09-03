import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Circle, HeadphonesIcon, Wind, Hand, Battery, Zap, Droplets, ArrowDown } from "lucide-react";

interface SymptomGridProps {
  onSymptomSelect: (symptomName: string, severity: number) => void;
  searchTerm: string;
  isLoading: boolean;
}

interface Symptom {
  name: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
}

const commonSymptoms: Symptom[] = [
  {
    name: "Stomach ache",
    icon: AlertTriangle,
    color: "bg-red-100 text-red-500",
  },
  {
    name: "Nausea",
    icon: Circle,
    color: "bg-yellow-100 text-yellow-500",
  },
  {
    name: "Headache",
    icon: HeadphonesIcon,
    color: "bg-purple-100 text-purple-500",
  },
  {
    name: "Bloating",
    icon: Wind,
    color: "bg-orange-100 text-orange-500",
  },
  {
    name: "Rash",
    icon: Hand,
    color: "bg-pink-100 text-pink-500",
  },
  {
    name: "Fatigue",
    icon: Battery,
    color: "bg-blue-100 text-blue-500",
  },
  {
    name: "Cramps",
    icon: Zap,
    color: "bg-red-100 text-red-600",
  },
  {
    name: "Diarrhea",
    icon: Droplets,
    color: "bg-brown-100 text-brown-500",
  },
  {
    name: "Constipation",
    icon: ArrowDown,
    color: "bg-gray-100 text-gray-600",
  },
];

export default function SymptomGrid({ onSymptomSelect, searchTerm, isLoading }: SymptomGridProps) {
  const [selectedSymptom, setSelectedSymptom] = useState<string | null>(null);
  const [severity, setSeverity] = useState(1);

  const filteredSymptoms = commonSymptoms.filter((symptom) =>
    symptom.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSymptomClick = (symptomName: string) => {
    setSelectedSymptom(symptomName);
  };

  const handleSeveritySelect = (severityLevel: number) => {
    setSeverity(severityLevel);
    if (selectedSymptom) {
      onSymptomSelect(selectedSymptom, severityLevel);
      setSelectedSymptom(null);
      setSeverity(1);
    }
  };

  if (selectedSymptom) {
    return (
      <Card className="rounded-xl">
        <CardContent className="p-6">
          <h3 className="font-semibold text-navy mb-4 text-center">
            How severe is your {selectedSymptom.toLowerCase()}?
          </h3>
          
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((level) => {
              const labels = {
                1: "Very Mild",
                2: "Mild",
                3: "Moderate",
                4: "Severe",
                5: "Very Severe",
              };

              return (
                <Button
                  key={level}
                  variant="outline"
                  onClick={() => handleSeveritySelect(level)}
                  disabled={isLoading}
                  className="w-full justify-between p-4 hover:bg-gray-50"
                >
                  <span>{level}. {labels[level as keyof typeof labels]}</span>
                  <div className="flex space-x-1">
                    {Array.from({ length: 5 }, (_, i) => (
                      <div
                        key={i}
                        className={`w-3 h-3 rounded-full ${
                          i < level ? "bg-[hsl(142,25%,64%)]" : "bg-gray-200"
                        }`}
                      />
                    ))}
                  </div>
                </Button>
              );
            })}
          </div>

          <Button
            variant="ghost"
            onClick={() => setSelectedSymptom(null)}
            className="w-full mt-4 text-gray-medium"
          >
            Cancel
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-4">
      {filteredSymptoms.map((symptom) => {
        const Icon = symptom.icon;
        
        return (
          <Button
            key={symptom.name}
            variant="ghost"
            onClick={() => handleSymptomClick(symptom.name)}
            disabled={isLoading}
            className="flex flex-col items-center space-y-3 p-4 h-auto hover:bg-gray-50"
          >
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${symptom.color}`}>
              <Icon size={24} />
            </div>
            <span className="text-sm font-medium text-navy text-center">
              {symptom.name}
            </span>
          </Button>
        );
      })}
    </div>
  );
}
