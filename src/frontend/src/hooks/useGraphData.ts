import { useMemo } from 'react';
import type { AnalysisResult } from '../backend';

interface GraphNode {
  id: string;
  radius: number;
  color: string;
  isSuspicious: boolean;
  ringId?: string;
  suspicionScore?: number;
  patterns?: string[];
}

interface GraphEdge {
  source: string;
  target: string;
}

export function useGraphData(analysisResult: AnalysisResult, selectedRingId?: string | null) {
  const { nodes, edges } = useMemo(() => {
    const accountMap = new Map<string, GraphNode>();
    const edgeSet = new Set<string>();
    const edgeList: GraphEdge[] = [];

    // Create nodes from suspicious accounts
    analysisResult.suspicious_accounts.forEach(acc => {
      const score = Number(acc.suspicion_score);
      const isHighRisk = score >= 80;
      const isSelected = selectedRingId ? acc.ring_id === selectedRingId : false;

      accountMap.set(acc.account_id, {
        id: acc.account_id,
        radius: isHighRisk ? 16 : 12,
        color: isSelected
          ? 'oklch(0.577 0.245 27.325)'
          : isHighRisk
          ? 'oklch(0.704 0.191 22.216)'
          : 'oklch(0.627 0.265 303.9)',
        isSuspicious: true,
        ringId: acc.ring_id,
        suspicionScore: score,
        patterns: acc.detected_patterns,
      });
    });

    // Add nodes from fraud rings
    analysisResult.fraud_rings.forEach(ring => {
      ring.member_accounts.forEach(accountId => {
        if (!accountMap.has(accountId)) {
          const isSelected = selectedRingId === ring.ring_id;
          accountMap.set(accountId, {
            id: accountId,
            radius: 12,
            color: isSelected
              ? 'oklch(0.577 0.245 27.325)'
              : 'oklch(0.627 0.265 303.9)',
            isSuspicious: true,
            ringId: ring.ring_id,
          });
        }
      });

      // Create edges within ring (circular pattern)
      for (let i = 0; i < ring.member_accounts.length; i++) {
        const source = ring.member_accounts[i];
        const target = ring.member_accounts[(i + 1) % ring.member_accounts.length];
        const edgeKey = `${source}-${target}`;
        if (!edgeSet.has(edgeKey)) {
          edgeSet.add(edgeKey);
          edgeList.push({ source, target });
        }
      }
    });

    // Ensure we have at least some nodes for visualization
    if (accountMap.size === 0) {
      // Create sample nodes from summary
      const totalAccounts = Number(analysisResult.summary.total_accounts_analyzed);
      const sampleSize = Math.min(20, totalAccounts);
      for (let i = 0; i < sampleSize; i++) {
        const id = `ACC_${String(i).padStart(5, '0')}`;
        accountMap.set(id, {
          id,
          radius: 10,
          color: 'oklch(0.488 0.243 264.376)',
          isSuspicious: false,
        });
      }
    }

    return {
      nodes: Array.from(accountMap.values()),
      edges: edgeList,
    };
  }, [analysisResult, selectedRingId]);

  return { nodes, edges };
}
