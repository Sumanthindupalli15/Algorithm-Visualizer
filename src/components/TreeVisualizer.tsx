import { useState, useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';
import {
  TreeNode,
  TreeNodeState,
  TreeAnimationFrame,
  buildBST,
  generateBSTValues,
  assignPositions,
  cloneTree,
  bstInsert,
  bstSearch,
  bstDelete,
  inorderTraversal,
  preorderTraversal,
  postorderTraversal,
  treeOperationInfo,
} from '../algorithms/tree';
import styles from '../styles/TreeVisualizer.module.css';

type OperationKey = 'insert' | 'search' | 'delete' | 'inorder' | 'preorder' | 'postorder';

const nodeColors: Record<TreeNodeState, string> = {
  default: '#30363d',
  current: '#f85149',
  found: '#3fb950',
  inserting: '#58a6ff',
  deleting: '#f0883e',
  visited: '#3fb950',
  comparing: '#d29922',
};

const nodeStrokes: Record<TreeNodeState, string> = {
  default: '#484f58',
  current: '#f85149',
  found: '#3fb950',
  inserting: '#58a6ff',
  deleting: '#f0883e',
  visited: '#3fb950',
  comparing: '#d29922',
};

function needsValueInput(op: OperationKey): boolean {
  return op === 'insert' || op === 'search' || op === 'delete';
}

function collectAllValues(node: TreeNode | null): number[] {
  if (!node) return [];
  return [...collectAllValues(node.left), node.value, ...collectAllValues(node.right)];
}

export default function TreeVisualizer() {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [operation, setOperation] = useState<OperationKey>('insert');
  const [treeSize, setTreeSize] = useState(8);
  const [speed, setSpeed] = useState(50);
  const [inputValue, setInputValue] = useState('');
  const [treeRoot, setTreeRoot] = useState<TreeNode | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [description, setDescription] = useState('Click Play to start');
  const [traversalOrder, setTraversalOrder] = useState<number[]>([]);
  // Fixed dimensions for the tree SVG
  const [dimensions] = useState({ width: 800, height: 500 });
  const [logs, setLogs] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const animationRef = useRef<number | null>(null);
  const isRunningRef = useRef(false);
  const speedRef = useRef(speed);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  // No-op: Do not update dimensions on resize. The SVG and node positions are fixed after creation.

  // Generate tree
  const generateTree = useCallback(() => {
    if (isRunningRef.current) return;
    const values = generateBSTValues(treeSize);
    const root = buildBST(values);
    assignPositions(root, dimensions.width, dimensions.height);
    setTreeRoot(root);
    setDescription('Click Play to start');
    setTraversalOrder([]);
  }, [treeSize, dimensions]);

  useEffect(() => {
    generateTree();
  }, [generateTree]);

  // D3 rendering
  const renderTree = useCallback(
    (frame?: TreeAnimationFrame) => {
      const svg = d3.select(svgRef.current);
      svg.selectAll('*').remove();

      const root = frame?.root ?? treeRoot;
      if (!root) return;

      // Assign positions on the frame clone
      assignPositions(root, dimensions.width, dimensions.height);

      // Collect nodes and edges
      const nodes: TreeNode[] = [];
      const edges: { parent: TreeNode; child: TreeNode }[] = [];

      function traverse(node: TreeNode | null): void {
        if (!node) return;
        nodes.push(node);
        if (node.left) {
          edges.push({ parent: node, child: node.left });
          traverse(node.left);
        }
        if (node.right) {
          edges.push({ parent: node, child: node.right });
          traverse(node.right);
        }
      }
      traverse(root);

      // Draw edges
      const edgeGroup = svg.append('g');
      edges.forEach(({ parent, child }) => {
        edgeGroup
          .append('line')
          .attr('x1', parent.x!)
          .attr('y1', parent.y!)
          .attr('x2', child.x!)
          .attr('y2', child.y!)
          .attr('stroke', '#484f58')
          .attr('stroke-width', 2)
          .attr('opacity', 0.6);
      });

      // Draw nodes
      const nodeGroup = svg.append('g');
      nodes.forEach((node) => {
        const state: TreeNodeState = node.state || 'default';
        const g = nodeGroup.append('g').attr('transform', `translate(${node.x},${node.y})`);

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
          .text(node.value);
      });
    },
    [treeRoot, dimensions]
  );

  useEffect(() => {
    renderTree();
  }, [renderTree]);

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
    if (!treeRoot && operation !== 'insert') return;

    let frames: TreeAnimationFrame[] = [];

    if (operation === 'insert') {
      const val = inputValue.trim() !== '' ? parseInt(inputValue, 10) : Math.floor(Math.random() * 99) + 1;
      if (isNaN(val)) {
        setDescription('Please enter a valid number');
        return;
      }
      // Work on a deep copy
      const rootCopy = cloneTree(treeRoot);
      frames = bstInsert(rootCopy, val);
      // After animation, update the actual tree
      const finalRoot = frames.length > 0 ? frames[frames.length - 1].root : rootCopy;
      setTimeout(() => {
        if (finalRoot) assignPositions(finalRoot, dimensions.width, dimensions.height);
        setTreeRoot(finalRoot);
      }, frames.length * Math.max(50, 1050 - speedRef.current * 10) + 200);
    } else if (operation === 'search') {
      const val = inputValue.trim() !== '' ? parseInt(inputValue, 10) : NaN;
      if (isNaN(val)) {
        setDescription('Please enter a value to search');
        return;
      }
      frames = bstSearch(treeRoot, val);
    } else if (operation === 'delete') {
      const val = inputValue.trim() !== '' ? parseInt(inputValue, 10) : NaN;
      if (isNaN(val)) {
        setDescription('Please enter a value to delete');
        return;
      }
      const rootCopy = cloneTree(treeRoot);
      frames = bstDelete(rootCopy, val);
      const finalRoot = frames.length > 0 ? frames[frames.length - 1].root : rootCopy;
      setTimeout(() => {
        if (finalRoot) assignPositions(finalRoot, dimensions.width, dimensions.height);
        setTreeRoot(finalRoot);
      }, frames.length * Math.max(50, 1050 - speedRef.current * 10) + 200);
    } else if (operation === 'inorder') {
      frames = inorderTraversal(treeRoot);
    } else if (operation === 'preorder') {
      frames = preorderTraversal(treeRoot);
    } else if (operation === 'postorder') {
      frames = postorderTraversal(treeRoot);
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
        stopAnimation();
        return;
      }

      const frame = frames[idx];
      renderTree(frame);
      setDescription(frame.description);
      setLogs(prev => [...prev, frame.description]);
      setTraversalOrder(frame.traversalOrder);
      idx++;

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [operation, treeRoot, inputValue, renderTree, stopAnimation, dimensions]);

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const info = treeOperationInfo[operation];
  const allValues = collectAllValues(treeRoot);

  return (
    <div className={styles.container}>
      {/* Controls */}
      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          <span className={styles.label}>Operation</span>
          <select
            className={styles.select}
            value={operation}
            onChange={(e) => {
              setOperation(e.target.value as OperationKey);
              setDescription('Click Play to start');
              setTraversalOrder([]);
              renderTree();
            }}
            disabled={isRunning}
          >
            <option value="insert">Insert</option>
            <option value="search">Search</option>
            <option value="delete">Delete</option>
            <option value="inorder">In-order</option>
            <option value="preorder">Pre-order</option>
            <option value="postorder">Post-order</option>
          </select>
        </div>

        {needsValueInput(operation) && (
          <div className={styles.controlGroup}>
            <span className={styles.label}>Value</span>
            <input
              type="number"
              className={styles.input}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={operation === 'insert' ? 'Random' : 'Enter value'}
              disabled={isRunning}
              min={1}
              max={99}
            />
          </div>
        )}

        <div className={styles.divider} />

        <div className={styles.controlGroup}>
          <span className={styles.label}>Size ({treeSize})</span>
          <input
            type="range"
            min={5}
            max={15}
            value={treeSize}
            onChange={(e) => setTreeSize(Number(e.target.value))}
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

        <button className={styles.btnSecondary} onClick={generateTree} disabled={isRunning}>
          ↻ New Tree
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

      {/* Tree */}
      <div className={styles.graphArea} ref={containerRef}>
        <svg
          ref={svgRef}
          className={styles.svgContainer}
          width={dimensions.width}
          height={dimensions.height}
          viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
        />
        {treeRoot && !isRunning && traversalOrder.length === 0 && (
          <div className={styles.hint}>
            Values: [{allValues.join(', ')}] · Click Play to begin
          </div>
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
            Default
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#f85149' }} />
            Current
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#3fb950' }} />
            Found/Visited
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#58a6ff' }} />
            Inserting
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#f0883e' }} />
            Deleting
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: '#d29922' }} />
            Comparing
          </div>
        </div>
      </div>

      {/* Traversal Order */}
      <div className={styles.infoPanel} style={{ visibility: traversalOrder.length > 0 ? 'visible' : 'hidden' }}>
        <span className={styles.infoTitle}>Traversal Order: </span>
        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', fontSize: '0.9rem' }}>
          {traversalOrder.length > 0 ? traversalOrder.join(' → ') : '\u00A0'}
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
