import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Upload, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CameraCaptureProps {
  onPhotoCapture: (photoUrl: string) => void;
  photoUrl?: string;
}

export default function CameraCapture({ onPhotoCapture, photoUrl }: CameraCaptureProps) {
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

  const handleDeletePhoto = () => {
    onPhotoCapture("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <>
      {photoUrl ? (
        /* Photo Preview */
        <div className="relative mx-auto mb-4">
          <img
            src={photoUrl}
            alt="Food photo preview"
            className="w-full max-w-xs h-48 object-cover rounded-xl mx-auto"
            data-testid="img-photo-preview"
          />
          <Button
            type="button"
            onClick={handleDeletePhoto}
            className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full p-0"
            data-testid="button-delete-photo"
          >
            <X size={16} />
          </Button>
        </div>
      ) : (
        /* Camera Capture Button */
        <>
          <Button
            type="button"
            onClick={handleCameraClick}
            disabled={isCapturing}
            className={`w-20 h-20 sage rounded-full flex items-center justify-center mx-auto mb-4 hover:sage-dark transition-colors camera-pulse ${
              isCapturing ? "opacity-50" : ""
            }`}
            data-testid="button-camera-capture"
          >
            {isCapturing ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Camera className="text-white text-2xl" size={24} />
            )}
          </Button>

          {/* Alternative upload button */}
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 text-sm text-gray-medium border-gray-300"
            size="sm"
            data-testid="button-upload-photo"
          >
            <Upload size={16} className="mr-1" />
            Or upload photo
          </Button>
        </>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
        data-testid="input-file"
      />
    </>
  );
}
