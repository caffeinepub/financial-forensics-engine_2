import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Users, AlertTriangle, Network, Clock } from 'lucide-react';
import type { AnalysisSummary as AnalysisSummaryType } from '../backend';

interface AnalysisSummaryProps {
  summary: AnalysisSummaryType;
}

export function AnalysisSummary({ summary }: AnalysisSummaryProps) {
  const stats = [
    {
      label: 'Total Accounts',
      value: Number(summary.total_accounts_analyzed).toLocaleString(),
      icon: Users,
      color: 'text-blue-500',
    },
    {
      label: 'Suspicious Accounts',
      value: Number(summary.suspicious_accounts_flagged).toLocaleString(),
      icon: AlertTriangle,
      color: 'text-orange-500',
    },
    {
      label: 'Fraud Rings Detected',
      value: Number(summary.fraud_rings_detected).toLocaleString(),
      icon: Network,
      color: 'text-red-500',
    },
    {
      label: 'Processing Time',
      value: `${summary.processing_time_seconds.toFixed(2)}s`,
      icon: Clock,
      color: 'text-green-500',
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Analysis Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="space-y-2">
              <div className="flex items-center gap-2">
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                <span className="text-sm text-muted-foreground">{stat.label}</span>
              </div>
              <div className="text-2xl font-bold">{stat.value}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
