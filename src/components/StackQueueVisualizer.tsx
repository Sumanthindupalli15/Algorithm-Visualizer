import { useState, useEffect, useRef, useCallback } from 'react';
import {
  stackPush,
  stackPop,
  stackPeek,
  queueEnqueue,
  queueDequeue,
  queuePeek,
  sqOperationInfo,
  generateItems,
  SQAnimationFrame,
  SQItemState,
  SQOperationKey,
} from '../algorithms/stackqueue';
import styles from '../styles/StackQueueVisualizer.module.css';

type DataStructure = 'stack' | 'queue';

const stackOperations: Record<string, (items: number[], value: number) => SQAnimationFrame[]> = {
  stackPush: (items, value) => stackPush(items, value),
  stackPop: (items) => stackPop(items),
  stackPeek: (items) => stackPeek(items),
};

const queueOperations: Record<string, (items: number[], value: number) => SQAnimationFrame[]> = {
  queueEnqueue: (items, value) => queueEnqueue(items, value),
  queueDequeue: (items) => queueDequeue(items),
  queuePeek: (items) => queuePeek(items),
};

const needsValueInput: Record<SQOperationKey, boolean> = {
  stackPush: true,
  stackPop: false,
  stackPeek: false,
  queueEnqueue: true,
  queueDequeue: false,
  queuePeek: false,
};

const itemStateColor: Record<SQItemState, string> = {
  default: '#4a5568',
  active: '#ecc94b',
  adding: '#48bb78',
  removing: '#f56565',
  peeking: '#4299e1',
};

const itemStateBorder: Record<SQItemState, string> = {
  default: '#2d3748',
  active: '#d69e2e',
  adding: '#38a169',
  removing: '#e53e3e',
  peeking: '#3182ce',
};

export default function StackQueueVisualizer() {
  const [dataStructure, setDataStructure] = useState<DataStructure>('stack');
  const [operation, setOperation] = useState<SQOperationKey>('stackPush');
  const [itemSize, setItemSize] = useState(6);
  const [speed, setSpeed] = useState(50);
  const [items, setItems] = useState<number[]>(() => generateItems(6));
  const [displayItems, setDisplayItems] = useState<SQAnimationFrame['items']>(() =>
    items.map((v) => ({ value: v, state: 'default' as SQItemState }))
  );
  const [inputValue, setInputValue] = useState(42);
  const [isRunning, setIsRunning] = useState(false);
  const [description, setDescription] = useState('Press Play to start visualization');
  const [frameIndex, setFrameIndex] = useState(0);
  const [totalFrames, setTotalFrames] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const animationRef = useRef<number | null>(null);
  const framesRef = useRef<SQAnimationFrame[]>([]);
  const frameIdxRef = useRef(0);
  const speedRef = useRef(speed);
  const isRunningRef = useRef(false);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const resetItems = useCallback(() => {
    if (isRunningRef.current) return;
    const newItems = generateItems(itemSize);
    setItems(newItems);
    setDisplayItems(newItems.map((v) => ({ value: v, state: 'default' as SQItemState })));
    setDescription('Press Play to start visualization');
    setFrameIndex(0);
    setTotalFrames(0);
    framesRef.current = [];
    frameIdxRef.current = 0;
  }, [itemSize]);

  useEffect(() => {
    resetItems();
  }, [itemSize, resetItems]);

  // When switching data structure, reset operation and items
  useEffect(() => {
    setOperation(dataStructure === 'stack' ? 'stackPush' : 'queueEnqueue');
    resetItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataStructure]);

  const stopAnimation = useCallback(() => {
    isRunningRef.current = false;
    setIsRunning(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const startAnimation = useCallback(() => {
    const ops = dataStructure === 'stack' ? stackOperations : queueOperations;
    const fn = ops[operation];
    if (!fn) return;

    const frames = fn(items, inputValue);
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
        // Update the underlying items with the final frame
        const finalItems = frames[frames.length - 1].items;
        setItems(finalItems.map((item) => item.value));
        stopAnimation();
        return;
      }

      const frame = frames[idx];
      setDisplayItems(frame.items);
      setDescription(frame.description);
      setLogs(prev => [...prev, frame.description]);
      setFrameIndex(idx);

      frameIdxRef.current++;
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [dataStructure, operation, items, inputValue, stopAnimation]);

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const info = sqOperationInfo[operation];

  // ─── Stack Visualization (vertical, top at top) ─────────────────
  const renderStack = () => {
    const reversed = [...displayItems].reverse(); // top of stack shown at top
    return (
      <div className={styles.stackContainer}>
        {reversed.length === 0 && <div className={styles.emptyMessage}>Empty Stack</div>}
        {reversed.map((item, index) => (
          <div key={index} className={styles.stackItemWrapper}>
            {index === 0 && (
              <span className={styles.pointerLabel}>TOP →</span>
            )}
            {index !== 0 && <span className={styles.pointerLabelSpacer} />}
            <div
              className={styles.stackItem}
              style={{
                backgroundColor: itemStateColor[item.state],
                borderColor: itemStateBorder[item.state],
              }}
            >
              <span className={styles.itemValue}>{item.value}</span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // ─── Queue Visualization (horizontal, front on left) ────────────
  const renderQueue = () => (
    <div className={styles.queueContainer}>
      {displayItems.length === 0 && <div className={styles.emptyMessage}>Empty Queue</div>}
      {displayItems.length > 0 && (
        <>
          <span className={styles.queueLabel}>FRONT</span>
          <div className={styles.queueItems}>
            {displayItems.map((item, index) => (
              <div
                key={index}
                className={styles.queueItem}
                style={{
                  backgroundColor: itemStateColor[item.state],
                  borderColor: itemStateBorder[item.state],
                }}
              >
                <span className={styles.itemValue}>{item.value}</span>
              </div>
            ))}
          </div>
          <span className={styles.queueLabel}>REAR</span>
        </>
      )}
    </div>
  );

  return (
    <div className={styles.container}>
      {/* Controls */}
      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          <span className={styles.label}>Type</span>
          <select
            className={styles.select}
            value={dataStructure}
            onChange={(e) => {
              if (isRunningRef.current) stopAnimation();
              setDataStructure(e.target.value as DataStructure);
            }}
            disabled={isRunning}
          >
            <option value="stack">Stack</option>
            <option value="queue">Queue</option>
          </select>
        </div>

        <div className={styles.divider} />

        <div className={styles.controlGroup}>
          <span className={styles.label}>Operation</span>
          <select
            className={styles.select}
            value={operation}
            onChange={(e) => {
              setOperation(e.target.value as SQOperationKey);
              if (isRunningRef.current) stopAnimation();
              setDisplayItems(items.map((v) => ({ value: v, state: 'default' as SQItemState })));
              setDescription('Press Play to start visualization');
              setFrameIndex(0);
              setTotalFrames(0);
            }}
            disabled={isRunning}
          >
            {dataStructure === 'stack' ? (
              <>
                <option value="stackPush">Push</option>
                <option value="stackPop">Pop</option>
                <option value="stackPeek">Peek</option>
              </>
            ) : (
              <>
                <option value="queueEnqueue">Enqueue</option>
                <option value="queueDequeue">Dequeue</option>
                <option value="queuePeek">Peek</option>
              </>
            )}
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
            max={12}
            value={itemSize}
            onChange={(e) => setItemSize(Number(e.target.value))}
            disabled={isRunning}
          />
          <span className={styles.sliderValue}>{itemSize}</span>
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

        <button className={styles.btnSecondary} onClick={resetItems} disabled={isRunning}>
          ↻ Reset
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
        {dataStructure === 'stack' ? renderStack() : renderQueue()}

        <div className={styles.statsBar}>
          <div style={{ display: 'flex', gap: 24 }}>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Items:</span>
              <span className={styles.statValue}>{displayItems.length}</span>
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
              <div className={styles.legendDot} style={{ background: itemStateColor.default }} />
              Default
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: itemStateColor.active }} />
              Active
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: itemStateColor.adding }} />
              Adding
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: itemStateColor.removing }} />
              Removing
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: itemStateColor.peeking }} />
              Peeking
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
