import { Button } from "@/components/ui/button";
import { type AnalysisResult } from "@shared/schema";

interface AnalysisResultProps {
  result: AnalysisResult;
}

export default function AnalysisResult({ result }: AnalysisResultProps) {
  const getResultColor = () => {
    if (result.result === "FAKE" && result.confidence >= 65) return "RED";
    if (result.result === "REAL" && result.confidence >= 60) return "GREEN";
    return "YELLOW";
  };

  const getResultColorClass = () => {
    const color = getResultColor();
    if (color === "RED") return "bg-destructive/10 border-destructive text-destructive";
    if (color === "GREEN") return "bg-green-50 border-green-500 text-green-700";
    return "bg-yellow-50 border-yellow-500 text-yellow-700";
  };

  const getResultIcon = () => {
    const color = getResultColor();
    if (color === "RED") return "fas fa-exclamation-triangle";
    if (color === "GREEN") return "fas fa-check-circle";
    return "fas fa-question-circle";
  };

  const getResultTitle = () => {
    const color = getResultColor();
    if (color === "RED") return `${result.result} - Red Flag`;
    if (color === "GREEN") return `${result.result} - Green Flag`;
    return `${result.result} - Yellow Flag`;
  };

  const getResultDescription = () => {
    const color = getResultColor();
    if (color === "RED") return "High risk of misinformation detected";
    if (color === "GREEN") return "Content appears to be legitimate";
    return "Uncertain - requires further verification";
  };

  return (
    <div className="bg-card rounded-xl shadow-lg border border-border overflow-hidden" data-testid="analysis-result">
      {/* Result Header */}
      <div className={`border-l-4 p-6 ${getResultColorClass()}`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className={`rounded-full p-2 ${
              getResultColor() === "RED" ? "bg-destructive text-destructive-foreground" :
              getResultColor() === "GREEN" ? "bg-green-500 text-white" :
              "bg-yellow-500 text-white"
            }`}>
              <i className={`${getResultIcon()} text-lg`}></i>
            </div>
            <div>
              <h3 className="text-xl font-bold flex items-center" data-testid="result-title">
                <span className={`flag-indicator ${
                  getResultColor() === "RED" ? "flag-red" :
                  getResultColor() === "GREEN" ? "flag-green" :
                  "flag-yellow"
                }`}></span>
                {getResultTitle()}
              </h3>
              <p className="text-sm opacity-80" data-testid="result-description">
                {getResultDescription()}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold" data-testid="result-confidence">
              {result.confidence}%
            </p>
            <p className="text-xs opacity-70">Confidence</p>
          </div>
        </div>
      </div>

      {/* Confidence Bar */}
      <div className="p-6 border-b border-border">
        <div className="mb-3">
          <div className="flex justify-between text-sm text-muted-foreground mb-1">
            <span>Confidence Level</span>
            <span data-testid="confidence-score">{result.confidence}/100</span>
          </div>
          <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
            <div 
              className="confidence-bar h-full rounded-full" 
              style={{ width: `${result.confidence}%` }}
              data-testid="confidence-bar"
            ></div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center text-xs">
          <div className="text-muted-foreground">
            <div className="w-3 h-3 bg-destructive rounded-full mx-auto mb-1"></div>
            Fake (65%+)
          </div>
          <div className="text-muted-foreground">
            <div className="w-3 h-3 bg-yellow-500 rounded-full mx-auto mb-1"></div>
            Uncertain (40-65%)
          </div>
          <div className="text-muted-foreground">
            <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-1"></div>
            Real (60%+)
          </div>
        </div>
      </div>

      {/* Analysis Details */}
      <div className="p-6 space-y-6">
        {/* Reason */}
        <div>
          <h4 className="font-semibold text-foreground mb-2 flex items-center">
            <i className="fas fa-cog mr-2 text-primary"></i>
            Technical Analysis
          </h4>
          <p className="text-muted-foreground bg-muted p-3 rounded-lg" data-testid="analysis-reason">
            {result.reason}
          </p>
        </div>

        {/* Explanations */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* English Explanation */}
          <div className="space-y-3">
            <h4 className="font-semibold text-foreground flex items-center">
              <span className="mr-2 text-xl">🇬🇧</span>
              English Summary
            </h4>
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground" data-testid="summary-english">
                {result.why_card_en}
              </p>
            </div>
          </div>

          {/* Hindi Explanation */}
          <div className="space-y-3">
            <h4 className="font-semibold text-foreground flex items-center">
              <span className="mr-2 text-xl">🇮🇳</span>
              हिंदी सारांश
            </h4>
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground" data-testid="summary-hindi">
                {result.why_card_hi}
              </p>
            </div>
          </div>
        </div>

        {/* Red Flags */}
        {result.red_flags.length > 0 && (
          <div>
            <h4 className="font-semibold text-foreground mb-3 flex items-center">
              <i className="fas fa-flag mr-2 text-destructive"></i>
              Detected Red Flags
            </h4>
            <div className="grid sm:grid-cols-2 gap-3" data-testid="red-flags">
              {result.red_flags.map((flag, index) => (
                <div 
                  key={index}
                  className="flex items-center space-x-3 p-3 bg-destructive/5 rounded-lg border border-destructive/20"
                  data-testid={`red-flag-${index}`}
                >
                  <i className="fas fa-exclamation-triangle text-destructive"></i>
                  <span className="text-sm font-medium">{flag}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="bg-accent/50 rounded-lg p-4 border border-border">
          <h4 className="font-semibold text-foreground mb-3 flex items-center">
            <i className="fas fa-shield-alt mr-2 text-primary"></i>
            Recommended Actions
          </h4>
          <div className="space-y-2">
            {getResultColor() === "RED" && (
              <Button 
                className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                data-testid="button-report"
              >
                <i className="fas fa-flag mr-2"></i>
                Generate Report for Authorities
              </Button>
            )}
            <div className="grid sm:grid-cols-2 gap-2">
              <Button 
                variant="secondary"
                className="flex items-center justify-center space-x-2"
                data-testid="button-share"
              >
                <i className="fas fa-share"></i>
                <span>Share Analysis</span>
              </Button>
              <Button 
                variant="secondary"
                className="flex items-center justify-center space-x-2"
                data-testid="button-download"
              >
                <i className="fas fa-download"></i>
                <span>Download Report</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
