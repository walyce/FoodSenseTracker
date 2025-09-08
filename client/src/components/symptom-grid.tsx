import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, Circle, HeadphonesIcon, Wind, Hand, Battery, Zap, Droplets, ArrowDown,
  Flame, Activity, Clock, Target, Skull, Coffee, Thermometer, Eye, Brain, Heart
} from "lucide-react";

interface SymptomGridProps {
  onSymptomSelect: (symptomName: string, severity: number) => void;
  searchTerm: string;
  isLoading: boolean;
}

interface Symptom {
  name: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  category: 'pain' | 'bowel' | 'stomach' | 'gas' | 'general' | 'other';
  keywords: string[];
  isCommon?: boolean;
}

const allSymptoms: Symptom[] = [
  // Common symptoms (displayed by default)
  {
    name: "Stomach ache",
    icon: AlertTriangle,
    color: "bg-red-100 text-red-500",
    category: "pain",
    keywords: ["stomach pain", "abdominal pain", "belly ache", "tummy ache", "gut pain"],
    isCommon: true,
  },
  {
    name: "Nausea",
    icon: Circle,
    color: "bg-yellow-100 text-yellow-500",
    category: "stomach",
    keywords: ["queasy", "sick", "unsettled stomach", "motion sickness", "morning sickness"],
    isCommon: true,
  },
  {
    name: "Headache",
    icon: HeadphonesIcon,
    color: "bg-purple-100 text-purple-500",
    category: "other",
    keywords: ["head pain", "migraine", "tension headache", "pressure"],
    isCommon: true,
  },
  {
    name: "Bloating",
    icon: Wind,
    color: "bg-orange-100 text-orange-500",
    category: "gas",
    keywords: ["swollen", "distended", "full", "tight", "expanded", "puffy"],
    isCommon: true,
  },
  {
    name: "Rash",
    icon: Hand,
    color: "bg-pink-100 text-pink-500",
    category: "other",
    keywords: ["skin reaction", "hives", "bumps", "irritation", "red spots"],
    isCommon: true,
  },
  {
    name: "Fatigue",
    icon: Battery,
    color: "bg-blue-100 text-blue-500",
    category: "general",
    keywords: ["tired", "exhausted", "weak", "drained", "low energy"],
    isCommon: true,
  },
  {
    name: "Cramps",
    icon: Zap,
    color: "bg-red-100 text-red-600",
    category: "pain",
    keywords: ["cramping", "spasms", "sharp pain", "contractions"],
    isCommon: true,
  },
  {
    name: "Diarrhea",
    icon: Droplets,
    color: "bg-brown-100 text-brown-500",
    category: "bowel",
    keywords: ["loose stools", "watery", "frequent bowel movements", "runny"],
    isCommon: true,
  },
  {
    name: "Constipation",
    icon: ArrowDown,
    color: "bg-gray-100 text-gray-600",
    category: "bowel",
    keywords: ["blocked", "hard stools", "difficult", "straining", "backed up"],
    isCommon: true,
  },
  
  // Additional comprehensive symptoms
  {
    name: "Acid reflux",
    icon: Flame,
    color: "bg-red-100 text-red-400",
    category: "stomach",
    keywords: ["heartburn", "gerd", "burning", "chest pain", "regurgitation"],
  },
  {
    name: "Vomiting",
    icon: Activity,
    color: "bg-green-100 text-green-600",
    category: "stomach",
    keywords: ["throwing up", "puking", "being sick", "retching"],
  },
  {
    name: "Indigestion",
    icon: Target,
    color: "bg-orange-100 text-orange-600",
    category: "stomach",
    keywords: ["dyspepsia", "upset stomach", "fullness", "discomfort after eating"],
  },
  {
    name: "Gas",
    icon: Wind,
    color: "bg-green-100 text-green-500",
    category: "gas",
    keywords: ["flatulence", "wind", "farting", "belching", "burping"],
  },
  {
    name: "Burning sensation",
    icon: Flame,
    color: "bg-red-100 text-red-500",
    category: "pain",
    keywords: ["burning", "fire", "hot", "stinging", "scalding"],
  },
  {
    name: "Loss of appetite",
    icon: Circle,
    color: "bg-gray-100 text-gray-500",
    category: "general",
    keywords: ["no appetite", "not hungry", "food aversion", "dont want to eat"],
  },
  {
    name: "Abdominal tenderness",
    icon: AlertTriangle,
    color: "bg-red-100 text-red-300",
    category: "pain",
    keywords: ["tender", "sensitive", "sore", "painful to touch"],
  },
  {
    name: "Urgency",
    icon: Clock,
    color: "bg-yellow-100 text-yellow-600",
    category: "bowel",
    keywords: ["urgent", "sudden need", "cant wait", "immediate"],
  },
  {
    name: "Incomplete evacuation",
    icon: ArrowDown,
    color: "bg-brown-100 text-brown-400",
    category: "bowel",
    keywords: ["not finished", "incomplete", "still need to go", "not empty"],
  },
  {
    name: "Mucus in stool",
    icon: Droplets,
    color: "bg-blue-100 text-blue-400",
    category: "bowel",
    keywords: ["slimy", "mucous", "jelly", "clear discharge"],
  },
  {
    name: "Blood in stool",
    icon: Droplets,
    color: "bg-red-100 text-red-600",
    category: "bowel",
    keywords: ["bleeding", "bloody", "red", "hemorrhage"],
  },
  {
    name: "Dizziness",
    icon: Circle,
    color: "bg-purple-100 text-purple-400",
    category: "general",
    keywords: ["dizzy", "lightheaded", "vertigo", "spinning", "unsteady"],
  },
  {
    name: "Sweating",
    icon: Droplets,
    color: "bg-blue-100 text-blue-300",
    category: "general",
    keywords: ["perspiration", "clammy", "hot", "diaphoresis"],
  },
  {
    name: "Fever",
    icon: Thermometer,
    color: "bg-red-100 text-red-400",
    category: "general",
    keywords: ["high temperature", "hot", "pyrexia", "raised temperature"],
  },
  {
    name: "Chills",
    icon: Activity,
    color: "bg-blue-100 text-blue-600",
    category: "general",
    keywords: ["cold", "shivering", "shaking", "rigors"],
  },
  {
    name: "Back pain",
    icon: AlertTriangle,
    color: "bg-orange-100 text-orange-500",
    category: "pain",
    keywords: ["spine pain", "lower back", "upper back", "backache"],
  },
  {
    name: "Chest pain",
    icon: Heart,
    color: "bg-red-100 text-red-500",
    category: "pain",
    keywords: ["chest discomfort", "cardiac", "heart area", "sternum"],
  },
  {
    name: "Difficulty swallowing",
    icon: Circle,
    color: "bg-purple-100 text-purple-500",
    category: "stomach",
    keywords: ["dysphagia", "cant swallow", "choking", "stuck"],
  },
  {
    name: "Early satiety",
    icon: Target,
    color: "bg-gray-100 text-gray-500",
    category: "stomach",
    keywords: ["full quickly", "satisfied early", "cant finish meals"],
  },
  {
    name: "Weight loss",
    icon: ArrowDown,
    color: "bg-blue-100 text-blue-500",
    category: "general",
    keywords: ["losing weight", "dropping pounds", "getting thinner"],
  },
  {
    name: "Weight gain",
    icon: Activity,
    color: "bg-green-100 text-green-500",
    category: "general",
    keywords: ["gaining weight", "putting on weight", "getting heavier"],
  },
  {
    name: "Joint pain",
    icon: Zap,
    color: "bg-orange-100 text-orange-600",
    category: "other",
    keywords: ["arthritis", "joint ache", "stiff joints", "swollen joints"],
  },
  {
    name: "Skin irritation",
    icon: Hand,
    color: "bg-pink-100 text-pink-400",
    category: "other",
    keywords: ["itchy skin", "dermatitis", "eczema", "red skin"],
  },
  {
    name: "Brain fog",
    icon: Brain,
    color: "bg-gray-100 text-gray-400",
    category: "general",
    keywords: ["mental fog", "cloudy thinking", "cant concentrate", "fuzzy"],
  },
  {
    name: "Mood changes",
    icon: Activity,
    color: "bg-purple-100 text-purple-300",
    category: "general",
    keywords: ["irritable", "anxious", "depressed", "emotional"],
  },
  {
    name: "Sleep issues",
    icon: Eye,
    color: "bg-blue-100 text-blue-400",
    category: "general",
    keywords: ["insomnia", "cant sleep", "restless", "tired"],
  },
  {
    name: "Food cravings",
    icon: Heart,
    color: "bg-pink-100 text-pink-300",
    category: "general",
    keywords: ["craving", "wanting specific foods", "urges"],
  },
];

export default function SymptomGrid({ onSymptomSelect, searchTerm, isLoading }: SymptomGridProps) {
  const [selectedSymptom, setSelectedSymptom] = useState<string | null>(null);
  const [severity, setSeverity] = useState(1);

  // Show common symptoms by default, all symptoms when searching
  const symptomsToShow = searchTerm.trim() 
    ? allSymptoms.filter((symptom) => {
        const searchLower = searchTerm.toLowerCase();
        return symptom.name.toLowerCase().includes(searchLower) ||
               symptom.keywords.some(keyword => keyword.toLowerCase().includes(searchLower));
      })
    : allSymptoms.filter(symptom => symptom.isCommon);

  const filteredSymptoms = symptomsToShow;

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
            className="flex flex-col items-center space-y-3 p-4 h-auto bg-white rounded-xl border border-gray-200 shadow-sm hover:bg-gray-50"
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
