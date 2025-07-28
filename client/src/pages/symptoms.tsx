import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, HelpCircle, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import SymptomGrid from "@/components/symptom-grid";

export default function Symptoms() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const createSymptomMutation = useMutation({
    mutationFn: async (data: { name: string; severity: number; notes?: string }) => {
      const response = await apiRequest("POST", "/api/symptoms", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/symptoms"] });
      toast({
        title: "Symptom logged!",
        description: "Your symptom has been recorded successfully.",
      });
      setLocation("/diary");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to log symptom. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSymptomSelect = (symptomName: string, severity: number) => {
    createSymptomMutation.mutate({
      name: symptomName,
      severity,
      notes: `Logged via symptoms screen`,
    });
  };

  const getCurrentDateTime = () => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    }) + " • " + new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="flex items-center p-4 border-b border-light">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => setLocation("/diary")}
          className="mr-4"
        >
          <ArrowLeft className="text-gray-medium" size={20} />
        </Button>
        <div className="flex-1">
          <h1 className="font-semibold text-navy">Log Symptoms</h1>
          <p className="text-sm text-gray-medium">{getCurrentDateTime()}</p>
        </div>
        <Button variant="ghost" size="icon">
          <HelpCircle className="text-gray-medium" size={20} />
        </Button>
      </div>

      <div className="p-4">
        {/* Search */}
        <div className="mb-6">
          <Input
            type="text"
            placeholder="Search symptoms..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-4 border border-light rounded-xl focus:border-[hsl(142,25%,64%)] focus:outline-none"
          />
        </div>

        {/* Common Symptoms */}
        <div className="mb-8">
          <h3 className="font-semibold text-navy mb-6">Common symptoms</h3>
          <SymptomGrid 
            onSymptomSelect={handleSymptomSelect}
            searchTerm={searchTerm}
            isLoading={createSymptomMutation.isPending}
          />
        </div>

        {/* Add Custom Symptom */}
        <Button
          variant="outline"
          className="w-full p-4 border-2 border-dashed border-light rounded-xl text-gray-medium hover:border-[hsl(142,25%,64%)] hover:text-[hsl(142,25%,64%)] transition-colors mb-20"
        >
          <Plus className="mr-2" size={20} />
          Add custom symptom
        </Button>
      </div>
    </div>
  );
}
