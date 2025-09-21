export default function LoadingState() {
  return (
    <div className="bg-card rounded-xl shadow-lg border border-border p-8 mb-8" data-testid="loading-state">
      <div className="flex items-center justify-center space-x-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <div>
          <p className="text-lg font-medium text-foreground typing-animation">
            Analyzing content...
          </p>
          <p className="text-sm text-muted-foreground">
            This may take a few seconds
          </p>
        </div>
      </div>
    </div>
  );
}
