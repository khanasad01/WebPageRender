import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { type AnalysisResult } from "@shared/schema";

interface ImageUploadProps {
  onAnalysisStart: () => void;
  onAnalysisComplete: (result: AnalysisResult) => void;
  onAnalysisError: () => void;
}

export default function ImageUpload({ 
  onAnalysisStart, 
  onAnalysisComplete, 
  onAnalysisError 
}: ImageUploadProps) {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const imageAnalysisMutation = useMutation({
    mutationFn: async ({ image, description }: { image: string; description?: string }): Promise<AnalysisResult> => {
      const response = await apiRequest("POST", "/api/analyze-image", { image, description });
      return response.json();
    },
    onMutate: () => {
      onAnalysisStart();
    },
    onSuccess: (result) => {
      onAnalysisComplete(result);
      toast({
        title: "Image Analysis Complete",
        description: "Image has been successfully analyzed for misinformation.",
      });
    },
    onError: (error) => {
      onAnalysisError();
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Failed to analyze image",
        variant: "destructive",
      });
    },
  });

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: "File Too Large",
          description: "Please select an image smaller than 5MB",
          variant: "destructive",
        });
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid File Type",
          description: "Please select an image file",
          variant: "destructive",
        });
        return;
      }

      setSelectedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data:image/jpeg;base64, prefix
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedImage) {
      toast({
        title: "No Image Selected",
        description: "Please select an image to analyze",
        variant: "destructive",
      });
      return;
    }

    try {
      const base64Image = await convertToBase64(selectedImage);
      imageAnalysisMutation.mutate({ 
        image: base64Image, 
        description: description.trim() || undefined 
      });
    } catch (error) {
      toast({
        title: "Error Processing Image",
        description: "Failed to process the selected image",
        variant: "destructive",
      });
    }
  };

  const clearForm = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setDescription("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="bg-card rounded-xl shadow-lg border border-border p-8 mb-8">
      <form onSubmit={handleSubmit} className="space-y-6" data-testid="image-upload-form">
        <div>
          <label className="block text-sm font-medium text-foreground mb-3">
            <i className="fas fa-image mr-2 text-primary"></i>
            Upload Image for Analysis
          </label>
          
          <div className="space-y-4">
            {/* File Input */}
            <div className="flex items-center justify-center w-full">
              <label 
                htmlFor="imageInput" 
                className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-border rounded-lg cursor-pointer bg-muted hover:bg-muted/80 transition-colors"
              >
                {imagePreview ? (
                  <div className="relative w-full h-full">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className="w-full h-full object-contain rounded-lg"
                      data-testid="image-preview"
                    />
                    <div className="absolute top-2 right-2">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={(e) => {
                          e.preventDefault();
                          clearForm();
                        }}
                        data-testid="button-remove-image"
                      >
                        <i className="fas fa-times"></i>
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <i className="fas fa-cloud-upload-alt text-4xl text-muted-foreground mb-4"></i>
                    <p className="mb-2 text-sm text-muted-foreground">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 5MB</p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  id="imageInput"
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageSelect}
                  data-testid="input-image"
                />
              </label>
            </div>

            {/* Description Input */}
            <div>
              <label htmlFor="descriptionInput" className="block text-sm font-medium text-foreground mb-2">
                Description (Optional)
              </label>
              <Textarea
                id="descriptionInput"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full resize-vertical"
                placeholder="Describe what you see or your concerns about this image..."
                data-testid="input-description"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            type="submit"
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-3 px-6 flex items-center justify-center space-x-2"
            disabled={imageAnalysisMutation.isPending || !selectedImage}
            data-testid="button-analyze-image"
          >
            <i className="fas fa-search"></i>
            <span>{imageAnalysisMutation.isPending ? "Analyzing..." : "Analyze Image"}</span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="font-medium py-3 px-6 flex items-center justify-center space-x-2"
            onClick={clearForm}
            disabled={imageAnalysisMutation.isPending}
            data-testid="button-clear-image"
          >
            <i className="fas fa-refresh"></i>
            <span>Clear</span>
          </Button>
        </div>
      </form>
    </div>
  );
}