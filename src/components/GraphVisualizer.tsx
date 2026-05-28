import { useState, useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';
import {
  GraphNode,
  GraphEdge,
  GraphAnimationFrame,
  NodeState,
  bfs,
  dfs,
  dijkstra,
  graphAlgorithmInfo,
  generateRandomGraph,
} from '../algorithms/graph';
import styles from '../styles/GraphVisualizer.module.css';

type AlgorithmKey = 'bfs' | 'dfs' | 'dijkstra';

const graphAlgorithms: Record<AlgorithmKey, (n: GraphNode[], e: GraphEdge[], s: number) => GraphAnimationFrame[]> = {
  bfs,
  dfs,
  dijkstra,
};

const nodeColors: Record<NodeState, string> = {
  default: '#30363d',
  visiting: '#d29922',
  visited: '#3fb950',
  current: '#f85149',
  path: '#bc8cff',
};

const nodeStrokes: Record<NodeState, string> = {
  default: '#484f58',
  visiting: '#d29922',
  visited: '#3fb950',
  current: '#f85149',
  path: '#bc8cff',
};

function edgeKey(a: number, b: number): string {
  return `${Math.min(a, b)}-${Math.max(a, b)}`;
}

export default function GraphVisualizer() {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [algorithm, setAlgorithm] = useState<AlgorithmKey>('bfs');
  const [nodeCount, setNodeCount] = useState(8);
  const [speed, setSpeed] = useState(50);
  // Store original node positions for scaling
  const [originalGraphData, setOriginalGraphData] = useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>({ nodes: [], edges: [] });
  const [graphData, setGraphData] = useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>({ nodes: [], edges: [] });
  const [isRunning, setIsRunning] = useState(false);
  const [description, setDescription] = useState('Click Play to start traversal from node 0');
  const [visitOrder, setVisitOrder] = useState<number[]>([]);
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 });
  const [logs, setLogs] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const animationRef = useRef<number | null>(null);
  const isRunningRef = useRef(false);
  const speedRef = useRef(speed);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  // Observe container size
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) {
        setDimensions({ width, height });
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);


  // Generate graph only when nodeCount changes or user clicks New Graph
  const generateGraph = useCallback(() => {
    if (isRunningRef.current) return;
    const data = generateRandomGraph(nodeCount, 800, 500); // Use base size for layout
    setOriginalGraphData(data);
    setGraphData(scaleGraphData(data, dimensions.width, dimensions.height));
    setDescription('Click Play to start traversal from node 0');
    setVisitOrder([]);
  }, [nodeCount, dimensions.width, dimensions.height]);

  // Scale node positions to current container size
  function scaleGraphData(data: { nodes: GraphNode[]; edges: GraphEdge[] }, width: number, height: number) {
    const baseW = 800, baseH = 500;
    const scaleX = width / baseW;
    const scaleY = height / baseH;
    return {
      nodes: data.nodes.map(n => ({ ...n, x: n.x * scaleX, y: n.y * scaleY })),
      edges: data.edges
    };
  }

  // Only regenerate graph when nodeCount changes
  useEffect(() => {
    generateGraph();
    // eslint-disable-next-line
  }, [nodeCount]);

  // On resize, scale node positions
  useEffect(() => {
    if (originalGraphData.nodes.length > 0) {
      setGraphData(scaleGraphData(originalGraphData, dimensions.width, dimensions.height));
    }
    // eslint-disable-next-line
  }, [dimensions.width, dimensions.height]);

  // D3 rendering
  const renderGraph = useCallback(
    (frame?: GraphAnimationFrame) => {
      const svg = d3.select(svgRef.current);
      svg.selectAll('*').remove();

      const { nodes, edges } = graphData;
      if (nodes.length === 0) return;

      // Draw edges
      const edgeGroup = svg.append('g');
      edges.forEach((e) => {
        const src = nodes.find((n) => n.id === e.source)!;
        const tgt = nodes.find((n) => n.id === e.target)!;
        const ek = edgeKey(e.source, e.target);
        const state = frame?.edgeStates[ek] || 'default';
        const color = state === 'active' ? '#f85149' : state === 'path' ? '#bc8cff' : '#30363d';
        const strokeWidth = state === 'default' ? 2 : 3;

        edgeGroup
          .append('line')
          .attr('x1', src.x)
          .attr('y1', src.y)
          .attr('x2', tgt.x)
          .attr('y2', tgt.y)
          .attr('stroke', color)
          .attr('stroke-width', strokeWidth)
          .attr('opacity', state === 'default' ? 0.5 : 1);

        // Weight label
        const mx = (src.x + tgt.x) / 2;
        const my = (src.y + tgt.y) / 2;
        edgeGroup
          .append('text')
          .attr('x', mx)
          .attr('y', my - 8)
          .attr('text-anchor', 'middle')
          .attr('font-size', '11px')
          .attr('font-family', 'var(--font-mono)')
          .attr('fill', '#6e7681')
          .text(e.weight);
      });

      // Draw nodes
      const nodeGroup = svg.append('g');
      nodes.forEach((n) => {
        const state: NodeState = frame?.nodeStates[n.id] || 'default';
        const g = nodeGroup.append('g').attr('transform', `translate(${n.x},${n.y})`);

        // Glow effect for active nodes
        if (state !== 'default') {
          g.append('circle')
            .attr('r', 26)
            .attr('fill', nodeColors[state])
            .attr('opacity', 0.2);
        }

        g.append('circle')
          .attr('r', 20)
          .attr('fill', nodeColors[state])
          .attr('stroke', nodeStrokes[state])
          .attr('stroke-width', 2);

        g.append('text')
          .attr('text-anchor', 'middle')
          .attr('dominant-baseline', 'central')
          .attr('font-size', '13px')
          .attr('font-weight', '600')
          .attr('font-family', 'var(--font-mono)')
          .attr('fill', '#fff')
          .attr('pointer-events', 'none')
          .text(n.id);
      });
    },
    [graphData]
  );

  useEffect(() => {
    renderGraph();
  }, [renderGraph]);

  // Animation
  const stopAnimation = useCallback(() => {
    isRunningRef.current = false;
    setIsRunning(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const startAnimation = useCallback(() => {
    const { nodes, edges } = graphData;
    if (nodes.length === 0) return;

    const frames = graphAlgorithms[algorithm](nodes, edges, 0);
    let idx = 0;
    isRunningRef.current = true;
    setIsRunning(true);
    setLogs([]);

    let lastTime = 0;

    const animate = (timestamp: number) => {
      if (!isRunningRef.current) return;

      const delay = Math.max(50, 1050 - speedRef.current * 10);
      if (timestamp - lastTime < delay) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }
      lastTime = timestamp;

      if (idx >= frames.length) {
        stopAnimation();
        return;
      }

      const frame = frames[idx];
      renderGraph(frame);
      setDescription(frame.description);
      setLogs(prev => [...prev, frame.description]);
      setVisitOrder(frame.visitOrder);
      idx++;

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [algorithm, graphData, renderGraph, stopAnimation]);

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const info = graphAlgorithmInfo[algorithm];

  return (
    <div className={styles.container}>
      {/* Controls */}
      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          <span className={styles.label}>Algorithm</span>
          <select
            className={styles.select}
            value={algorithm}
            onChange={(e) => {
              setAlgorithm(e.target.value as AlgorithmKey);
              setDescription('Click Play to start traversal from node 0');
              setVisitOrder([]);
              renderGraph();
            }}
            disabled={isRunning}
          >
            <option value="bfs">BFS</option>
            <option value="dfs">DFS</option>
            <option value="dijkstra">Dijkstra</option>
          </select>
        </div>

        <div className={styles.divider} />

        <div className={styles.controlGroup}>
          <span className={styles.label}>Nodes</span>
          <select
            className={styles.select}
            value={nodeCount}
            onChange={(e) => setNodeCount(Number(e.target.value))}
            disabled={isRunning}
          >
            {[5, 6, 7, 8, 9, 10, 12].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.controlGroup}>
          <span className={styles.label}>Speed</span>
          <input
            type="range"
            min={1}
            max={100}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            style={{ width: 100 }}
          />
        </div>

        <div className={styles.divider} />

        {!isRunning ? (
          <button className={styles.btnPrimary} onClick={startAnimation}>
            ▶ Play
          </button>
        ) : (
          <button className={styles.btnDanger} onClick={stopAnimation}>
            ⏹ Stop
          </button>
        )}

        <button className={styles.btnSecondary} onClick={generateGraph} disabled={isRunning}>
          ↻ New Graph
        </button>
      </div>

      {/* Info */}
      <div className={styles.infoPanel}>
        <span className={styles.infoTitle}>{info.name}</span>
        <span
          style={{
            marginLeft: 8,
            padding: '2px 8px',
            borderRadius: 4,
            fontFamily: 'var(--font-mono)',
            fontSize: '0.75rem',
            background: 'rgba(63,185,80,0.1)',
            color: 'var(--accent-green)',
          }}
        >
          {info.time}
        </span>
        <p className={styles.infoText}>{info.description}</p>
      </div>

      {/* Graph */}
      <div className={styles.graphArea} ref={containerRef}>
        <svg
          ref={svgRef}
          className={styles.svgContainer}
          width={dimensions.width}
          height={dimensions.height}
          viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
        />
        {graphData.nodes.length > 0 && !isRunning && visitOrder.length === 0 && (
          <div className={styles.hint}>Start node: 0 · Click Play to begin</div>
        )}
      </div>

      {/* Stats */}
      <div className={styles.statsBar}>
        <div style={{ display: 'flex', gap: 24 }}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Status:</span>
            <span className={styles.statValue} style={{ fontFamily: 'var(--font-mono)' }}>
              {description}
            </span>
          </div>
        </div>

        <div className={styles.legend}>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#30363d' }} />
            Unvisited
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#d29922' }} />
            Discovered
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#f85149' }} />
            Current
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#3fb950' }} />
            Visited
          </div>
        </div>
      </div>

      <div className={styles.infoPanel} style={{ visibility: visitOrder.length > 0 ? 'visible' : 'hidden' }}>
        <span className={styles.infoTitle}>Visit Order: </span>
        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', fontSize: '0.9rem' }}>
          {visitOrder.length > 0 ? visitOrder.join(' → ') : '\u00A0'}
        </span>
      </div>

      {/* Logs */}
      <div className="logPanel">
        <div className="logTitle">Steps Log</div>
        {logs.map((log, i) => (
          <div key={i} className="logEntry">
            <span className="logStep">{i + 1}.</span>
            <span>{log}</span>
          </div>
        ))}
        <div ref={logsEndRef} />
      </div>
    </div>
  );
}
