import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { type AnalysisResult } from "@shared/schema";

interface AnalysisFormProps {
  onAnalysisStart: () => void;
  onAnalysisComplete: (result: AnalysisResult) => void;
  onAnalysisError: () => void;
}

export default function AnalysisForm({ 
  onAnalysisStart, 
  onAnalysisComplete, 
  onAnalysisError 
}: AnalysisFormProps) {
  const [content, setContent] = useState("");
  const { toast } = useToast();

  const analysisMutation = useMutation({
    mutationFn: async (content: string): Promise<AnalysisResult> => {
      const response = await apiRequest("POST", "/api/analyze", { content });
      return response.json();
    },
    onMutate: () => {
      onAnalysisStart();
    },
    onSuccess: (result) => {
      onAnalysisComplete(result);
      toast({
        title: "Analysis Complete",
        description: "Content has been successfully analyzed.",
      });
    },
    onError: (error) => {
      onAnalysisError();
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Failed to analyze content",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (content.trim().length < 10) {
      toast({
        title: "Invalid Input",
        description: "Content must be at least 10 characters long",
        variant: "destructive",
      });
      return;
    }

    analysisMutation.mutate(content.trim());
  };

  const clearForm = () => {
    setContent("");
  };

  return (
    <div className="bg-card rounded-xl shadow-lg border border-border p-8 mb-8">
      <form onSubmit={handleSubmit} className="space-y-6" data-testid="analysis-form">
        <div>
          <label htmlFor="contentInput" className="block text-sm font-medium text-foreground mb-3">
            <i className="fas fa-edit mr-2 text-primary"></i>
            Enter Text or URL to Analyze
          </label>
          <Textarea
            id="contentInput"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
            className="w-full resize-vertical"
            placeholder="Paste text content, news article, or a URL you want to verify for misinformation..."
            required
            data-testid="input-content"
          />
          <p className="text-xs text-muted-foreground mt-2">
            <i className="fas fa-info-circle mr-1"></i>
            Minimum 10 characters required for analysis
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            type="submit"
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-3 px-6 flex items-center justify-center space-x-2"
            disabled={analysisMutation.isPending}
            data-testid="button-analyze"
          >
            <i className="fas fa-search"></i>
            <span>{analysisMutation.isPending ? "Analyzing..." : "Analyze Content"}</span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="font-medium py-3 px-6 flex items-center justify-center space-x-2"
            onClick={clearForm}
            disabled={analysisMutation.isPending}
            data-testid="button-clear"
          >
            <i className="fas fa-refresh"></i>
            <span>Clear</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
