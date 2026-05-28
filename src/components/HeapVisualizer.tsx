import { useState, useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';
import {
  HeapNodeState,
  HeapAnimationFrame,
  generateHeapArray,
  buildHeap,
  heapInsert,
  heapExtract,
  heapOperationInfo,
} from '../algorithms/heap';
import styles from '../styles/HeapVisualizer.module.css';

type OperationKey = 'insert' | 'extract' | 'build';

const nodeColors: Record<HeapNodeState, string> = {
  default: '#30363d',
  comparing: '#d29922',
  swapping: '#f85149',
  inserting: '#58a6ff',
  removing: '#f0883e',
  settled: '#3fb950',
};

const nodeStrokes: Record<HeapNodeState, string> = {
  default: '#484f58',
  comparing: '#d29922',
  swapping: '#f85149',
  inserting: '#58a6ff',
  removing: '#f0883e',
  settled: '#3fb950',
};

export default function HeapVisualizer() {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMinHeap, setIsMinHeap] = useState(false);
  const [operation, setOperation] = useState<OperationKey>('build');
  const [heapSize, setHeapSize] = useState(8);
  const [speed, setSpeed] = useState(50);
  const [inputValue, setInputValue] = useState('');
  const [heapArray, setHeapArray] = useState<number[]>([]);
  const [displayStates, setDisplayStates] = useState<HeapNodeState[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [description, setDescription] = useState('Click Play to start');
  // Fixed dimensions for the heap SVG
  const [dimensions] = useState({ width: 800, height: 350 });
  const [logs, setLogs] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const animationRef = useRef<number | null>(null);
  const isRunningRef = useRef(false);
  const speedRef = useRef(speed);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  // No-op: Do not update dimensions on resize. The SVG and node positions are fixed after creation.

  // Generate heap
  const generateHeap = useCallback(() => {
    if (isRunningRef.current) return;
    const arr = generateHeapArray(heapSize);
    setHeapArray(arr);
    setDisplayStates(new Array(arr.length).fill('default'));
    setDescription('Click Play to start');
  }, [heapSize]);

  useEffect(() => {
    generateHeap();
  }, [generateHeap]);

  // Tree layout helpers
  const getTreeDepth = useCallback((size: number) => {
    if (size === 0) return 0;
    return Math.floor(Math.log2(size)) + 1;
  }, []);

  const getNodePosition = useCallback(
    (index: number, totalNodes: number) => {
      const depth = getTreeDepth(totalNodes);
      const level = Math.floor(Math.log2(index + 1));
      const posInLevel = index - (Math.pow(2, level) - 1);
      const nodesInLevel = Math.pow(2, level);
      const padding = 40;
      const usableWidth = dimensions.width - 2 * padding;

      // Distribute evenly within the level
      const xSpacing = usableWidth / nodesInLevel;
      const x = padding + xSpacing * posInLevel + xSpacing / 2;

      const yPadding = 35;
      const usableHeight = dimensions.height - 2 * yPadding;
      const ySpacing = depth > 1 ? usableHeight / (depth - 1) : 0;
      const y = yPadding + level * ySpacing;

      return { x, y };
    },
    [dimensions, getTreeDepth]
  );

  // D3 rendering — tree view
  const renderTree = useCallback(
    (array: number[], states: HeapNodeState[]) => {
      const svg = d3.select(svgRef.current);
      svg.selectAll('*').remove();

      if (array.length === 0) return;

      const nodeRadius = 20;

      // Draw edges
      const edgeGroup = svg.append('g');
      for (let i = 0; i < array.length; i++) {
        const parentPos = getNodePosition(i, array.length);
        const leftIdx = 2 * i + 1;
        const rightIdx = 2 * i + 2;

        if (leftIdx < array.length) {
          const childPos = getNodePosition(leftIdx, array.length);
          edgeGroup
            .append('line')
            .attr('x1', parentPos.x)
            .attr('y1', parentPos.y)
            .attr('x2', childPos.x)
            .attr('y2', childPos.y)
            .attr('stroke', '#484f58')
            .attr('stroke-width', 2)
            .attr('opacity', 0.6);
        }
        if (rightIdx < array.length) {
          const childPos = getNodePosition(rightIdx, array.length);
          edgeGroup
            .append('line')
            .attr('x1', parentPos.x)
            .attr('y1', parentPos.y)
            .attr('x2', childPos.x)
            .attr('y2', childPos.y)
            .attr('stroke', '#484f58')
            .attr('stroke-width', 2)
            .attr('opacity', 0.6);
        }
      }

      // Draw nodes
      const nodeGroup = svg.append('g');
      for (let i = 0; i < array.length; i++) {
        const pos = getNodePosition(i, array.length);
        const state = states[i] || 'default';
        const g = nodeGroup.append('g').attr('transform', `translate(${pos.x},${pos.y})`);

        if (state !== 'default') {
          g.append('circle')
            .attr('r', nodeRadius + 6)
            .attr('fill', nodeColors[state])
            .attr('opacity', 0.2);
        }

        g.append('circle')
          .attr('r', nodeRadius)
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
          .text(array[i]);
      }
    },
    [getNodePosition]
  );

  // Render on data change
  useEffect(() => {
    renderTree(heapArray, displayStates);
  }, [heapArray, displayStates, renderTree]);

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
    let frames: HeapAnimationFrame[] = [];

    if (operation === 'build') {
      frames = buildHeap(heapArray, isMinHeap);
    } else if (operation === 'insert') {
      const val =
        inputValue.trim() !== '' ? parseInt(inputValue, 10) : Math.floor(Math.random() * 99) + 1;
      if (isNaN(val)) {
        setDescription('Please enter a valid number');
        return;
      }
      frames = heapInsert(heapArray, val, isMinHeap);
    } else if (operation === 'extract') {
      frames = heapExtract(heapArray, isMinHeap);
    }

    if (frames.length === 0) return;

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
        // Update heap state from the last frame
        const lastFrame = frames[frames.length - 1];
        setHeapArray(lastFrame.array);
        setDisplayStates(new Array(lastFrame.array.length).fill('default'));
        stopAnimation();
        return;
      }

      const frame = frames[idx];
      renderTree(frame.array, frame.states);
      setDisplayStates(frame.states);
      setHeapArray(frame.array);
      setDescription(frame.description);
      setLogs(prev => [...prev, frame.description]);
      idx++;

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [operation, heapArray, isMinHeap, inputValue, renderTree, stopAnimation]);

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const info = heapOperationInfo[operation];

  return (
    <div className={styles.container}>
      {/* Controls */}
      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          <span className={styles.label}>Heap Type</span>
          <select
            className={styles.select}
            value={isMinHeap ? 'min' : 'max'}
            onChange={(e) => setIsMinHeap(e.target.value === 'min')}
            disabled={isRunning}
          >
            <option value="max">Max Heap</option>
            <option value="min">Min Heap</option>
          </select>
        </div>

        <div className={styles.controlGroup}>
          <span className={styles.label}>Operation</span>
          <select
            className={styles.select}
            value={operation}
            onChange={(e) => {
              setOperation(e.target.value as OperationKey);
              setDescription('Click Play to start');
            }}
            disabled={isRunning}
          >
            <option value="build">Build Heap</option>
            <option value="insert">Insert</option>
            <option value="extract">Extract</option>
          </select>
        </div>

        {operation === 'insert' && (
          <div className={styles.controlGroup}>
            <span className={styles.label}>Value</span>
            <input
              type="number"
              className={styles.input}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Random"
              disabled={isRunning}
              min={1}
              max={99}
            />
          </div>
        )}

        <div className={styles.divider} />

        <div className={styles.controlGroup}>
          <span className={styles.label}>Size ({heapSize})</span>
          <input
            type="range"
            min={5}
            max={15}
            value={heapSize}
            onChange={(e) => setHeapSize(Number(e.target.value))}
            disabled={isRunning}
            style={{ width: 80 }}
          />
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

        <button className={styles.btnSecondary} onClick={generateHeap} disabled={isRunning}>
          ↻ Reset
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

      {/* Tree View */}
      <div className={styles.graphArea} ref={containerRef}>
        <svg
          ref={svgRef}
          className={styles.svgContainer}
          width={dimensions.width}
          height={dimensions.height}
          viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
        />
      </div>

      {/* Array View */}
      <div className={styles.arrayView}>
        <span className={styles.arrayLabel}>Array Representation</span>
        <div className={styles.arrayRow}>
          {heapArray.map((val, i) => {
            const state = displayStates[i] || 'default';
            return (
              <div key={i} className={styles.arrayCell}>
                <div
                  className={styles.arrayCellBox}
                  style={{
                    background: nodeColors[state],
                    borderColor: nodeStrokes[state],
                  }}
                >
                  {val}
                </div>
                <span className={styles.arrayIndex}>{i}</span>
              </div>
            );
          })}
        </div>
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
          <div className={styles.stat}>
            <span className={styles.statLabel}>Heap Size:</span>
            <span className={styles.statValue} style={{ fontFamily: 'var(--font-mono)' }}>
              {heapArray.length}
            </span>
          </div>
        </div>

        <div className={styles.legend}>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#30363d' }} />
            Default
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#d29922' }} />
            Comparing
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#f85149' }} />
            Swapping
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#58a6ff' }} />
            Inserting
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#f0883e' }} />
            Removing
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#3fb950' }} />
            Settled
          </div>
        </div>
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
