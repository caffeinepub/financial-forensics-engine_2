import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from './ui/sheet';
import { useGraphData } from '../hooks/useGraphData';
import type { AnalysisResult } from '../backend';

interface GraphVisualizationProps {
  analysisResult: AnalysisResult;
  selectedRingId?: string | null;
}

interface Node {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  isSuspicious: boolean;
  ringId?: string;
  suspicionScore?: number;
  patterns?: string[];
}

interface Edge {
  source: string;
  target: string;
}

export function GraphVisualization({ analysisResult, selectedRingId }: GraphVisualizationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [hoveredNode, setHoveredNode] = useState<Node | null>(null);
  const animationRef = useRef<number | null>(null);
  const { nodes: graphNodes, edges: graphEdges } = useGraphData(analysisResult, selectedRingId);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = Math.max(600, rect.height);
    };
    updateSize();
    window.addEventListener('resize', updateSize);

    // Initialize node positions
    const nodes: Node[] = graphNodes.map((node, i) => {
      const angle = (i / graphNodes.length) * 2 * Math.PI;
      const radius = Math.min(canvas.width, canvas.height) * 0.35;
      return {
        id: node.id,
        x: canvas.width / 2 + Math.cos(angle) * radius,
        y: canvas.height / 2 + Math.sin(angle) * radius,
        vx: 0,
        vy: 0,
        radius: node.radius,
        color: node.color,
        isSuspicious: node.isSuspicious,
        ringId: node.ringId,
        suspicionScore: node.suspicionScore,
        patterns: node.patterns,
      };
    });

    // Force simulation
    const simulate = () => {
      // Repulsion between nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[j].x - nodes[i].x;
          const dy = nodes[j].y - nodes[i].y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 500 / (dist * dist);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          nodes[i].vx -= fx;
          nodes[i].vy -= fy;
          nodes[j].vx += fx;
          nodes[j].vy += fy;
        }
      }

      // Attraction along edges
      graphEdges.forEach(edge => {
        const source = nodes.find(n => n.id === edge.source);
        const target = nodes.find(n => n.id === edge.target);
        if (source && target) {
          const dx = target.x - source.x;
          const dy = target.y - source.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = (dist - 100) * 0.01;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          source.vx += fx;
          source.vy += fy;
          target.vx -= fx;
          target.vy -= fy;
        }
      });

      // Center gravity
      nodes.forEach(node => {
        const dx = canvas.width / 2 - node.x;
        const dy = canvas.height / 2 - node.y;
        node.vx += dx * 0.001;
        node.vy += dy * 0.001;
      });

      // Update positions
      nodes.forEach(node => {
        node.x += node.vx;
        node.y += node.vy;
        node.vx *= 0.85;
        node.vy *= 0.85;

        // Boundary constraints
        const margin = node.radius + 10;
        node.x = Math.max(margin, Math.min(canvas.width - margin, node.x));
        node.y = Math.max(margin, Math.min(canvas.height - margin, node.y));
      });
    };

    // Render
    const render = () => {
      ctx.fillStyle = 'oklch(0.145 0 0)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw edges
      ctx.strokeStyle = 'oklch(0.3 0 0 / 0.3)';
      ctx.lineWidth = 1;
      graphEdges.forEach(edge => {
        const source = nodes.find(n => n.id === edge.source);
        const target = nodes.find(n => n.id === edge.target);
        if (source && target) {
          ctx.beginPath();
          ctx.moveTo(source.x, source.y);
          ctx.lineTo(target.x, target.y);
          ctx.stroke();

          // Draw arrow
          const angle = Math.atan2(target.y - source.y, target.x - source.x);
          const arrowSize = 8;
          const endX = target.x - Math.cos(angle) * target.radius;
          const endY = target.y - Math.sin(angle) * target.radius;
          ctx.beginPath();
          ctx.moveTo(endX, endY);
          ctx.lineTo(
            endX - arrowSize * Math.cos(angle - Math.PI / 6),
            endY - arrowSize * Math.sin(angle - Math.PI / 6)
          );
          ctx.lineTo(
            endX - arrowSize * Math.cos(angle + Math.PI / 6),
            endY - arrowSize * Math.sin(angle + Math.PI / 6)
          );
          ctx.closePath();
          ctx.fillStyle = 'oklch(0.3 0 0 / 0.3)';
          ctx.fill();
        }
      });

      // Draw nodes
      nodes.forEach(node => {
        const isHovered = hoveredNode?.id === node.id;
        const isSelected = selectedNode?.id === node.id;

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, 2 * Math.PI);
        ctx.fillStyle = node.color;
        ctx.fill();

        if (node.isSuspicious || isHovered || isSelected) {
          ctx.strokeStyle = isSelected ? 'oklch(0.922 0 0)' : 'oklch(0.704 0.191 22.216)';
          ctx.lineWidth = isHovered || isSelected ? 3 : 2;
          ctx.stroke();
        }

        // Draw label
        ctx.fillStyle = 'oklch(0.985 0 0)';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const label = node.id.length > 10 ? node.id.substring(0, 8) + '...' : node.id;
        ctx.fillText(label, node.x, node.y);
      });

      // Draw hover tooltip
      if (hoveredNode) {
        const padding = 8;
        const text = `${hoveredNode.id}${hoveredNode.suspicionScore ? ` (${hoveredNode.suspicionScore})` : ''}`;
        ctx.font = '12px sans-serif';
        const metrics = ctx.measureText(text);
        const width = metrics.width + padding * 2;
        const height = 24;
        const x = hoveredNode.x + hoveredNode.radius + 10;
        const y = hoveredNode.y - height / 2;

        ctx.fillStyle = 'oklch(0.269 0 0 / 0.95)';
        ctx.fillRect(x, y, width, height);
        ctx.strokeStyle = 'oklch(0.439 0 0)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, width, height);

        ctx.fillStyle = 'oklch(0.985 0 0)';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x + padding, y + height / 2);
      }
    };

    // Animation loop
    const animate = () => {
      simulate();
      render();
      animationRef.current = requestAnimationFrame(animate);
    };
    animate();

    // Mouse interaction
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const hovered = nodes.find(node => {
        const dx = x - node.x;
        const dy = y - node.y;
        return Math.sqrt(dx * dx + dy * dy) <= node.radius;
      });

      setHoveredNode(hovered || null);
      canvas.style.cursor = hovered ? 'pointer' : 'default';
    };

    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const clicked = nodes.find(node => {
        const dx = x - node.x;
        const dy = y - node.y;
        return Math.sqrt(dx * dx + dy * dy) <= node.radius;
      });

      setSelectedNode(clicked || null);
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('resize', updateSize);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('click', handleClick);
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [graphNodes, graphEdges, hoveredNode, selectedNode]);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Transaction Network Graph</CardTitle>
          <CardDescription>
            Interactive visualization of account relationships and money flow. Click nodes for details.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div ref={containerRef} className="w-full h-[600px] rounded-lg overflow-hidden border border-border">
            <canvas ref={canvasRef} />
          </div>
          <div className="flex gap-4 mt-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-[oklch(0.488_0.243_264.376)]" />
              <span>Normal Account</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-[oklch(0.704_0.191_22.216)] border-2 border-[oklch(0.704_0.191_22.216)]" />
              <span>Suspicious Account</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-[oklch(0.577_0.245_27.325)] border-2 border-[oklch(0.577_0.245_27.325)]" />
              <span>High Risk</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Sheet open={!!selectedNode} onOpenChange={() => setSelectedNode(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Account Details</SheetTitle>
            <SheetDescription>Detailed information about the selected account</SheetDescription>
          </SheetHeader>
          {selectedNode && (
            <div className="mt-6 space-y-4">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Account ID</div>
                <div className="font-mono text-sm">{selectedNode.id}</div>
              </div>
              {selectedNode.suspicionScore !== undefined && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Suspicion Score</div>
                  <div className="text-2xl font-bold">{selectedNode.suspicionScore}</div>
                </div>
              )}
              {selectedNode.ringId && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Fraud Ring</div>
                  <Badge variant="outline" className="font-mono">
                    {selectedNode.ringId}
                  </Badge>
                </div>
              )}
              {selectedNode.patterns && selectedNode.patterns.length > 0 && (
                <div>
                  <div className="text-sm text-muted-foreground mb-2">Detected Patterns</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedNode.patterns.map((pattern, i) => (
                      <Badge key={i} variant="secondary">
                        {pattern}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <div className="text-sm text-muted-foreground mb-1">Status</div>
                <Badge variant={selectedNode.isSuspicious ? 'destructive' : 'default'}>
                  {selectedNode.isSuspicious ? 'Suspicious' : 'Normal'}
                </Badge>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
