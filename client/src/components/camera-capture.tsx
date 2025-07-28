import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CameraCaptureProps {
  onPhotoCapture: (photoUrl: string) => void;
}

export default function CameraCapture({ onPhotoCapture }: CameraCaptureProps) {
  const [isCapturing, setIsCapturing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleCameraClick = () => {
    // For demo purposes, we'll simulate camera capture with file upload
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    setIsCapturing(true);

    // Create object URL for preview
    const objectUrl = URL.createObjectURL(file);
    
    // Simulate upload delay
    setTimeout(() => {
      onPhotoCapture(objectUrl);
      setIsCapturing(false);
      
      toast({
        title: "Photo captured!",
        description: "Your meal photo has been added.",
      });
    }, 1000);
  };

  return (
    <>
      <Button
        type="button"
        onClick={handleCameraClick}
        disabled={isCapturing}
        className={`w-20 h-20 sage rounded-full flex items-center justify-center mx-auto mb-4 hover:sage-dark transition-colors camera-pulse ${
          isCapturing ? "opacity-50" : ""
        }`}
      >
        {isCapturing ? (
          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <Camera className="text-white text-2xl" size={24} />
        )}
      </Button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Alternative upload button */}
      <Button
        type="button"
        variant="outline"
        onClick={() => fileInputRef.current?.click()}
        className="mt-2 text-sm text-gray-medium border-gray-300"
        size="sm"
      >
        <Upload size={16} className="mr-1" />
        Or upload photo
      </Button>
    </>
  );
}
