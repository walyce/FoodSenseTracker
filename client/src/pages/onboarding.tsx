import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Leaf, Camera, Heart, TrendingUp, Shield, Check } from "lucide-react";
import { useLocation } from "wouter";
import spaghettiImage from "@assets/generated_images/Spaghetti_with_meatballs_c782832b.png";

export default function Onboarding() {
  const [, setLocation] = useLocation();

  const handleGetStarted = () => {
    // Redirect to Replit Auth login
    window.location.href = "/api/login";
  };

  return (
    <div className="mint-bg p-6 min-h-screen">
      <div className="text-center pt-16">
        {/* App Logo */}
        <div className="w-16 h-16 mx-auto mb-6 sage rounded-full flex items-center justify-center">
          <Leaf className="text-white text-2xl" size={24} />
        </div>
        
        <h1 className="text-2xl font-bold text-navy mb-2">FoodSense</h1>
        <p className="text-gray-medium mb-12">Your personal food sensitivity tracker</p>
        
        <Card className="rounded-2xl mb-8 shadow-sm">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold text-navy mb-4">Welcome to your health journey</h2>
            <p className="text-gray-medium mb-6">
              Discover which foods make you feel your best. Our simple, private approach helps 
              you identify patterns between what you eat and how you feel.
            </p>
            
            <div className="flex items-center text-sm text-gray-medium">
              <Shield className="text-[hsl(142,25%,64%)] mr-2" size={16} />
              <span>Your data stays private and secure</span>
            </div>
          </CardContent>
        </Card>
        
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-navy mb-6">How it works</h3>
          
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="w-10 h-10 bg-[hsl(142,25%,64%)] bg-opacity-20 rounded-full flex items-center justify-center mr-4 mt-1">
                <Camera className="text-[hsl(142,25%,64%)]" size={18} />
              </div>
              <div className="text-left">
                <h4 className="font-medium text-navy">Snap a photo</h4>
                <p className="text-sm text-gray-medium">Quick photo logging of your meals</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="w-10 h-10 bg-[hsl(142,25%,64%)] bg-opacity-20 rounded-full flex items-center justify-center mr-4 mt-1">
                <Heart className="text-[hsl(142,25%,64%)]" size={18} />
              </div>
              <div className="text-left">
                <h4 className="font-medium text-navy">Track how you feel</h4>
                <p className="text-sm text-gray-medium">Log symptoms and energy levels</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="w-10 h-10 bg-[hsl(142,25%,64%)] bg-opacity-20 rounded-full flex items-center justify-center mr-4 mt-1">
                <TrendingUp className="text-[hsl(142,25%,64%)]" size={18} />
              </div>
              <div className="text-left">
                <h4 className="font-medium text-navy">Discover patterns</h4>
                <p className="text-sm text-gray-medium">AI identifies potential food triggers</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Example Food Entry */}
        <Card className="rounded-2xl mb-8 shadow-sm">
          <CardContent className="p-4">
            <h4 className="font-medium text-navy mb-3">Example food entry</h4>
            <img 
              src={spaghettiImage} 
              alt="Pasta dish with meatballs and basil" 
              className="w-full h-32 object-cover rounded-xl mb-2"
              data-testid="img-example-food"
            />
            <p className="text-sm text-gray-medium">Spaghetti with homemade meatballs</p>
          </CardContent>
        </Card>
        
        <div className="mb-8">
          <h4 className="font-medium text-navy mb-4">To get started, we need:</h4>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center text-left">
                <Camera className="text-[hsl(142,25%,64%)] mr-3" size={20} />
                <div>
                  <p className="font-medium text-navy">Camera access</p>
                  <p className="text-sm text-gray-medium">To capture food photos</p>
                </div>
              </div>
              <Check className="text-[hsl(142,25%,64%)]" size={20} />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center text-left">
                <div className="w-5 h-5 mr-3 flex items-center justify-center">
                  <div className="w-4 h-4 border-2 border-[hsl(142,25%,64%)] rounded-sm flex items-center justify-center">
                    <div className="w-2 h-2 bg-[hsl(142,25%,64%)] rounded-[1px]"></div>
                  </div>
                </div>
                <div>
                  <p className="font-medium text-navy">Notifications</p>
                  <p className="text-sm text-gray-medium">Gentle reminders to log meals</p>
                </div>
              </div>
              <Check className="text-gray-light" size={20} />
            </div>
          </div>
        </div>
        
        <Button 
          onClick={handleGetStarted}
          className="w-full sage text-white font-medium py-4 rounded-2xl h-14 hover:sage-dark"
        >
          Get Started
        </Button>
        
        <p className="text-xs text-gray-medium mt-4">
          By continuing, you agree to our{" "}
          <span className="text-[hsl(142,25%,64%)]">Terms</span> and{" "}
          <span className="text-[hsl(142,25%,64%)]">Privacy Policy</span>
        </p>
      </div>
    </div>
  );
}
