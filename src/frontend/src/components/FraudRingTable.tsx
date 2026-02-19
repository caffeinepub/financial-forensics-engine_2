import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { ArrowUpDown } from 'lucide-react';
import { Button } from './ui/button';
import type { FraudRing } from '../backend';

interface FraudRingTableProps {
  fraudRings: FraudRing[];
  onRingSelect?: (ringId: string) => void;
  selectedRingId?: string | null;
}

export function FraudRingTable({ fraudRings, onRingSelect, selectedRingId }: FraudRingTableProps) {
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const sortedRings = [...fraudRings].sort((a, b) => {
    const scoreA = Number(a.risk_score);
    const scoreB = Number(b.risk_score);
    return sortOrder === 'desc' ? scoreB - scoreA : scoreA - scoreB;
  });

  const toggleSort = () => {
    setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
  };

  const getPatternColor = (patternType: string) => {
    switch (patternType.toLowerCase()) {
      case 'cycle':
      case 'circular_fund_routing':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'smurfing':
        return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'shell_network':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      default:
        return 'bg-primary/10 text-primary border-primary/20';
    }
  };

  if (fraudRings.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Fraud Rings Detected</CardTitle>
          <CardDescription>No fraud rings detected in the analyzed data</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Fraud Rings Detected</CardTitle>
        <CardDescription>
          Click on a row to highlight the ring in the graph visualization
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ring ID</TableHead>
                <TableHead>Pattern Type</TableHead>
                <TableHead className="text-center">Member Count</TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleSort}
                    className="gap-1 hover:bg-transparent"
                  >
                    Risk Score
                    <ArrowUpDown className="w-3 h-3" />
                  </Button>
                </TableHead>
                <TableHead>Member Accounts</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedRings.map((ring) => (
                <TableRow
                  key={ring.ring_id}
                  className={`cursor-pointer transition-colors ${
                    selectedRingId === ring.ring_id ? 'bg-primary/10' : 'hover:bg-muted/50'
                  }`}
                  onClick={() => onRingSelect?.(ring.ring_id)}
                >
                  <TableCell className="font-mono text-sm">{ring.ring_id}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getPatternColor(ring.pattern_type)}>
                      {ring.pattern_type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">{ring.member_accounts.length}</TableCell>
                  <TableCell className="text-right">
                    <span className="font-semibold">{Number(ring.risk_score)}</span>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground max-w-md truncate">
                    {ring.member_accounts.join(', ')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
