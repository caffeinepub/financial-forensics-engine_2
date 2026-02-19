import { useState } from 'react';
import { CSVUploader } from './components/CSVUploader';
import { InstructionsSection } from './components/InstructionsSection';
import { GraphVisualization } from './components/GraphVisualization';
import { FraudRingTable } from './components/FraudRingTable';
import { AnalysisSummary } from './components/AnalysisSummary';
import { DownloadButton } from './components/DownloadButton';
import { LoadingIndicator } from './components/LoadingIndicator';
import { useAnalyzeTransactions } from './hooks/useQueries';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from './components/ui/alert';
import type { AnalysisResult } from './backend';

function App() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [selectedRingId, setSelectedRingId] = useState<string | null>(null);
  const { mutate: analyzeTransactions, isPending, error } = useAnalyzeTransactions();

  const handleCSVUpload = (csvData: string) => {
    analyzeTransactions(csvData, {
      onSuccess: (result) => {
        setAnalysisResult(result);
        setSelectedRingId(null);
      },
    });
  };

  const handleRingSelect = (ringId: string) => {
    setSelectedRingId(ringId);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <img 
              src="/assets/generated/fraud-shield-icon.dim_128x128.png" 
              alt="Fraud Shield" 
              className="w-10 h-10"
            />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Financial Forensics Engine</h1>
              <p className="text-sm text-muted-foreground">Money Muling Detection System</p>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/40">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'url(/assets/generated/forensics-hero.dim_1920x1080.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative container mx-auto px-4 py-16 text-center">
          <h2 className="text-4xl font-bold mb-4">Graph-Based Financial Crime Detection</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Upload transaction data to detect money muling networks through advanced graph analysis
          </p>
        </div>
      </section>

      <main className="container mx-auto px-4 py-8">
        {/* Instructions */}
        <InstructionsSection />

        {/* CSV Upload */}
        <div className="my-8">
          <CSVUploader onUpload={handleCSVUpload} disabled={isPending} />
        </div>

        {/* Error Display */}
        {error && (
          <Alert variant="destructive" className="mb-8">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error instanceof Error ? error.message : 'An error occurred during analysis'}
            </AlertDescription>
          </Alert>
        )}

        {/* Loading State */}
        {isPending && <LoadingIndicator />}

        {/* Results */}
        {analysisResult && !isPending && (
          <div className="space-y-8">
            {/* Summary */}
            <AnalysisSummary summary={analysisResult.summary} />

            {/* Download Button */}
            <div className="flex justify-center">
              <DownloadButton analysisResult={analysisResult} />
            </div>

            {/* Fraud Ring Table */}
            <FraudRingTable 
              fraudRings={analysisResult.fraud_rings} 
              onRingSelect={handleRingSelect}
              selectedRingId={selectedRingId}
            />

            {/* Graph Visualization */}
            <GraphVisualization 
              analysisResult={analysisResult}
              selectedRingId={selectedRingId}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 mt-16 py-8 bg-card/30">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} Financial Forensics Engine • Built with ❤️ using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                typeof window !== 'undefined' ? window.location.hostname : 'forensics-engine'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
