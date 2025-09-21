import { useState } from "react";
import AnalysisForm from "../components/analysis-form";
import AnalysisResult from "../components/analysis-result";
import LoadingState from "../components/loading-state";
import ImageUpload from "../components/image-upload";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type AnalysisResult as AnalysisResultType } from "@shared/schema";

export default function Home() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResultType | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="gradient-bg text-primary-foreground shadow-lg">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-white/20 rounded-lg p-3">
                <i className="fas fa-shield-alt text-2xl"></i>
              </div>
              <div>
                <h1 className="text-3xl font-bold" data-testid="app-title">TechGini</h1>
                <p className="text-primary-foreground/80 text-sm" data-testid="app-subtitle">
                  AI-Powered Misinformation Detection
                </p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <i className="fas fa-users"></i>
                <span data-testid="stats-analyses">1M+ Analyses</span>
              </div>
              <div className="flex items-center space-x-2">
                <i className="fas fa-clock"></i>
                <span data-testid="stats-realtime">Real-time Results</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-12 max-w-4xl">
        {/* Introduction Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-foreground mb-4" data-testid="hero-title">
            Detect Misinformation Instantly
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="hero-description">
            Our advanced AI analyzes text content and URLs to identify potential misinformation, scams, and fake news with detailed explanations.
          </p>
        </div>

        {/* Analysis Tabs */}
        <Tabs defaultValue="text" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="text" data-testid="tab-text">
              <i className="fas fa-edit mr-2"></i>
              Text Analysis
            </TabsTrigger>
            <TabsTrigger value="image" data-testid="tab-image">
              <i className="fas fa-image mr-2"></i>
              Image Analysis
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="text" className="mt-6">
            <AnalysisForm 
              onAnalysisStart={() => setIsAnalyzing(true)}
              onAnalysisComplete={(result: AnalysisResultType) => {
                setAnalysisResult(result);
                setIsAnalyzing(false);
              }}
              onAnalysisError={() => setIsAnalyzing(false)}
            />
          </TabsContent>
          
          <TabsContent value="image" className="mt-6">
            <ImageUpload 
              onAnalysisStart={() => setIsAnalyzing(true)}
              onAnalysisComplete={(result: AnalysisResultType) => {
                setAnalysisResult(result);
                setIsAnalyzing(false);
              }}
              onAnalysisError={() => setIsAnalyzing(false)}
            />
          </TabsContent>
        </Tabs>

        {/* Loading State */}
        {isAnalyzing && <LoadingState />}

        {/* Analysis Result */}
        {analysisResult && !isAnalyzing && (
          <AnalysisResult result={analysisResult} />
        )}

        {/* Additional Features */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-card rounded-lg shadow border border-border p-6 text-center" data-testid="feature-image">
            <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-image text-primary text-xl"></i>
            </div>
            <h3 className="font-semibold text-foreground mb-2">Image Analysis</h3>
            <p className="text-sm text-muted-foreground">Upload images to detect deepfakes and manipulated content</p>
          </div>
          <div className="bg-card rounded-lg shadow border border-border p-6 text-center" data-testid="feature-url">
            <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-globe text-primary text-xl"></i>
            </div>
            <h3 className="font-semibold text-foreground mb-2">URL Verification</h3>
            <p className="text-sm text-muted-foreground">Check websites and links for malicious content and scams</p>
          </div>
          <div className="bg-card rounded-lg shadow border border-border p-6 text-center" data-testid="feature-language">
            <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-language text-primary text-xl"></i>
            </div>
            <h3 className="font-semibold text-foreground mb-2">Multi-Language</h3>
            <p className="text-sm text-muted-foreground">Supports analysis in English, Hindi, and other Indian languages</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-20">
        <div className="container mx-auto px-6 py-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold text-foreground mb-4 flex items-center" data-testid="footer-brand">
                <i className="fas fa-shield-alt mr-2 text-primary"></i>
                TechGini
              </h3>
              <p className="text-sm text-muted-foreground">
                Protecting communities from misinformation through advanced AI technology.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3">Features</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Real-time Analysis</li>
                <li>Multi-language Support</li>
                <li>Image Detection</li>
                <li>Report Generation</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>API Documentation</li>
                <li>Telegram Bot</li>
                <li>Help Center</li>
                <li>Community</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3">Contact</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>support@techgini.ai</li>
                <li>@TechGiniBot</li>
                <li>GitHub</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border pt-6 mt-6 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 TechGini. Built with AI for truth and transparency.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
