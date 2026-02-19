import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { FileText, Database, Calendar } from 'lucide-react';

export function InstructionsSection() {
  return (
    <Card className="bg-card/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          CSV Format Requirements
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Database className="w-4 h-4 text-primary" />
              Required Columns
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 ml-6">
              <li>• transaction_id (String)</li>
              <li>• sender_id (String)</li>
              <li>• receiver_id (String)</li>
              <li>• amount (Float)</li>
              <li>• timestamp (DateTime)</li>
            </ul>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Calendar className="w-4 h-4 text-primary" />
              Timestamp Format
            </div>
            <p className="text-sm text-muted-foreground ml-6">
              YYYY-MM-DD HH:MM:SS
              <br />
              <span className="text-xs">Example: 2026-02-19 14:30:00</span>
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <img 
                src="/assets/generated/fraud-shield-icon.dim_128x128.png" 
                alt="Detection" 
                className="w-4 h-4"
              />
              Detection Patterns
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 ml-6">
              <li>• Circular fund routing</li>
              <li>• Smurfing (fan-in/out)</li>
              <li>• Shell account networks</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
