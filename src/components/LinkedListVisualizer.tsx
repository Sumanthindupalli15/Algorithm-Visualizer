import { useState, useEffect, useRef, useCallback } from 'react';
import {
  insertAtHead,
  insertAtTail,
  deleteAtHead,
  deleteAtTail,
  searchNode,
  reverseList,
  llOperationInfo,
  generateLinkedList,
  LLAnimationFrame,
  LLNodeState,
  LLOperationKey,
} from '../algorithms/linkedlist';
import styles from '../styles/LinkedListVisualizer.module.css';

const operations: Record<LLOperationKey, (list: number[], value: number) => LLAnimationFrame[]> = {
  insertAtHead: (list, value) => insertAtHead(list, value),
  insertAtTail: (list, value) => insertAtTail(list, value),
  deleteAtHead: (list) => deleteAtHead(list),
  deleteAtTail: (list) => deleteAtTail(list),
  searchNode: (list, value) => searchNode(list, value),
  reverseList: (list) => reverseList(list),
};

const needsValueInput: Record<LLOperationKey, boolean> = {
  insertAtHead: true,
  insertAtTail: true,
  deleteAtHead: false,
  deleteAtTail: false,
  searchNode: true,
  reverseList: false,
};

const nodeStateColor: Record<LLNodeState, string> = {
  default: '#4a5568',
  current: '#ecc94b',
  found: '#48bb78',
  inserting: '#4299e1',
  deleting: '#f56565',
  traversed: '#9f7aea',
};

const nodeStateBorder: Record<LLNodeState, string> = {
  default: '#2d3748',
  current: '#d69e2e',
  found: '#38a169',
  inserting: '#3182ce',
  deleting: '#e53e3e',
  traversed: '#805ad5',
};

export default function LinkedListVisualizer() {
  const [operation, setOperation] = useState<LLOperationKey>('insertAtHead');
  const [listSize, setListSize] = useState(7);
  const [speed, setSpeed] = useState(50);
  const [list, setList] = useState<number[]>(() => generateLinkedList(7));
  const [displayNodes, setDisplayNodes] = useState<LLAnimationFrame['nodes']>(() =>
    list.map((v) => ({ value: v, state: 'default' as LLNodeState }))
  );
  const [inputValue, setInputValue] = useState(42);
  const [isRunning, setIsRunning] = useState(false);
  const [description, setDescription] = useState('Press Play to start visualization');
  const [frameIndex, setFrameIndex] = useState(0);
  const [totalFrames, setTotalFrames] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const animationRef = useRef<number | null>(null);
  const framesRef = useRef<LLAnimationFrame[]>([]);
  const frameIdxRef = useRef(0);
  const speedRef = useRef(speed);
  const isRunningRef = useRef(false);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const resetList = useCallback(() => {
    if (isRunningRef.current) return;
    const newList = generateLinkedList(listSize);
    setList(newList);
    setDisplayNodes(newList.map((v) => ({ value: v, state: 'default' as LLNodeState })));
    setDescription('Press Play to start visualization');
    setFrameIndex(0);
    setTotalFrames(0);
    framesRef.current = [];
    frameIdxRef.current = 0;
  }, [listSize]);

  useEffect(() => {
    resetList();
  }, [listSize, resetList]);

  const stopAnimation = useCallback(() => {
    isRunningRef.current = false;
    setIsRunning(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const startAnimation = useCallback(() => {
    const frames = operations[operation](list, inputValue);
    framesRef.current = frames;
    frameIdxRef.current = 0;
    setTotalFrames(frames.length);
    setLogs([]);
    isRunningRef.current = true;
    setIsRunning(true);

    let lastTime = 0;

    const animate = (timestamp: number) => {
      if (!isRunningRef.current) return;

      const delay = Math.max(5, 505 - speedRef.current * 5);
      if (timestamp - lastTime < delay) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }
      lastTime = timestamp;

      const idx = frameIdxRef.current;
      if (idx >= frames.length) {
        // Update the underlying list with the final frame's nodes
        const finalNodes = frames[frames.length - 1].nodes;
        setList(finalNodes.map((n) => n.value));
        stopAnimation();
        return;
      }

      const frame = frames[idx];
      setDisplayNodes(frame.nodes);
      setDescription(frame.description);
      setLogs(prev => [...prev, frame.description]);
      setFrameIndex(idx);

      frameIdxRef.current++;
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [operation, list, inputValue, stopAnimation]);



  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const info = llOperationInfo[operation];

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
              setOperation(e.target.value as LLOperationKey);
              if (isRunningRef.current) stopAnimation();
              setDisplayNodes(list.map((v) => ({ value: v, state: 'default' as LLNodeState })));
              setDescription('Press Play to start visualization');
              setFrameIndex(0);
              setTotalFrames(0);
            }}
            disabled={isRunning}
          >
            <option value="insertAtHead">Insert at Head</option>
            <option value="insertAtTail">Insert at Tail</option>
            <option value="deleteAtHead">Delete at Head</option>
            <option value="deleteAtTail">Delete at Tail</option>
            <option value="searchNode">Search Node</option>
            <option value="reverseList">Reverse List</option>
          </select>
        </div>

        {needsValueInput[operation] && (
          <>
            <div className={styles.divider} />
            <div className={styles.controlGroup}>
              <span className={styles.label}>Value</span>
              <input
                type="number"
                className={styles.numberInput}
                min={1}
                max={99}
                value={inputValue}
                onChange={(e) => setInputValue(Number(e.target.value))}
                disabled={isRunning}
              />
            </div>
          </>
        )}

        <div className={styles.divider} />

        <div className={styles.controlGroup}>
          <span className={styles.label}>Size</span>
          <input
            type="range"
            className={styles.slider}
            min={3}
            max={15}
            value={listSize}
            onChange={(e) => setListSize(Number(e.target.value))}
            disabled={isRunning}
          />
          <span className={styles.sliderValue}>{listSize}</span>
        </div>

        <div className={styles.controlGroup}>
          <span className={styles.label}>Speed</span>
          <input
            type="range"
            className={styles.slider}
            min={1}
            max={100}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          />
          <span className={styles.sliderValue}>{speed}x</span>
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

        <button className={styles.btnSecondary} onClick={resetList} disabled={isRunning}>
          ↻ New List
        </button>
      </div>

      {/* Info panel */}
      <div className={styles.infoPanel}>
        <span className={styles.infoTitle}>
          {info.name}
          <span className={styles.complexityBadge}>Time: {info.time}</span>
        </span>
        <p className={styles.infoText}>{info.description}</p>
      </div>

      {/* Visualization */}
      <div className={styles.visualization}>
        <div className={styles.nodesContainer}>
          {displayNodes.map((node, index) => (
            <div key={index} className={styles.nodeWrapper}>
              <div
                className={styles.nodeBox}
                style={{
                  backgroundColor: nodeStateColor[node.state],
                  borderColor: nodeStateBorder[node.state],
                }}
              >
                <span className={styles.nodeValue}>{node.value}</span>
              </div>
              {index < displayNodes.length - 1 && (
                <svg className={styles.arrow} width="40" height="24" viewBox="0 0 40 24">
                  <line x1="0" y1="12" x2="30" y2="12" stroke="#a0aec0" strokeWidth="2" />
                  <polygon points="30,6 40,12 30,18" fill="#a0aec0" />
                </svg>
              )}
            </div>
          ))}
          {displayNodes.length === 0 && (
            <div className={styles.emptyList}>Empty List</div>
          )}
        </div>

        <div className={styles.statsBar}>
          <div style={{ display: 'flex', gap: 24 }}>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Nodes:</span>
              <span className={styles.statValue}>{displayNodes.length}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Step:</span>
              <span className={styles.statValue}>
                {frameIndex}/{totalFrames || '—'}
              </span>
            </div>
          </div>

          <div className={styles.legend}>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: nodeStateColor.default }} />
              Default
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: nodeStateColor.current }} />
              Current
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: nodeStateColor.found }} />
              Found
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: nodeStateColor.inserting }} />
              Inserting
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: nodeStateColor.deleting }} />
              Deleting
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: nodeStateColor.traversed }} />
              Traversed
            </div>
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
