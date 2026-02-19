import { Card, CardContent } from './ui/card';
import { Loader2 } from 'lucide-react';

export function LoadingIndicator() {
  return (
    <Card className="border-primary/20">
      <CardContent className="py-12">
        <div className="flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
          <div className="text-center">
            <p className="text-lg font-medium">Analyzing transactions...</p>
            <p className="text-sm text-muted-foreground mt-1">
              Detecting fraud patterns and building network graph
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
