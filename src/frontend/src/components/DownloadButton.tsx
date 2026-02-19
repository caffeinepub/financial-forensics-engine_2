import { Button } from './ui/button';
import { Download } from 'lucide-react';
import type { AnalysisResult } from '../backend';

interface DownloadButtonProps {
  analysisResult: AnalysisResult;
}

export function DownloadButton({ analysisResult }: DownloadButtonProps) {
  const handleDownload = () => {
    // Convert BigInt to Number for JSON serialization
    const jsonData = {
      suspicious_accounts: analysisResult.suspicious_accounts.map(acc => ({
        account_id: acc.account_id,
        suspicion_score: Number(acc.suspicion_score),
        detected_patterns: acc.detected_patterns,
        ring_id: acc.ring_id || null,
      })),
      fraud_rings: analysisResult.fraud_rings.map(ring => ({
        ring_id: ring.ring_id,
        member_accounts: ring.member_accounts,
        pattern_type: ring.pattern_type,
        risk_score: Number(ring.risk_score),
      })),
      summary: {
        total_accounts_analyzed: Number(analysisResult.summary.total_accounts_analyzed),
        suspicious_accounts_flagged: Number(analysisResult.summary.suspicious_accounts_flagged),
        fraud_rings_detected: Number(analysisResult.summary.fraud_rings_detected),
        processing_time_seconds: analysisResult.summary.processing_time_seconds,
      },
    };

    const blob = new Blob([JSON.stringify(jsonData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fraud_analysis_results.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Button onClick={handleDownload} size="lg" className="gap-2">
      <Download className="w-4 h-4" />
      Download JSON Results
    </Button>
  );
}
