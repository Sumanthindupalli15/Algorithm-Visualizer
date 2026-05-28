import { useState, useEffect, useRef, useCallback } from 'react';
import {
  hashInsert,
  hashSearch,
  hashDelete,
  hashOperationInfo,
  generateHashData,
  HashAnimationFrame,
  BucketState,
} from '../algorithms/hashing';
import styles from '../styles/HashingVisualizer.module.css';

type MethodKey = 'chaining' | 'linear-probing' | 'quadratic-probing';
type OperationKey = 'insert' | 'search' | 'delete';

const TABLE_SIZES = [7, 11, 13, 17];

const bucketStateClass: Record<BucketState, string> = {
  default: styles.bucketDefault,
  hashing: styles.bucketHashing,
  collision: styles.bucketCollision,
  placed: styles.bucketPlaced,
  searching: styles.bucketSearching,
  found: styles.bucketFound,
  empty: styles.bucketEmpty,
};

export default function HashingVisualizer() {
  const [method, setMethod] = useState<MethodKey>('chaining');
  const [operation, setOperation] = useState<OperationKey>('insert');
  const [tableSize, setTableSize] = useState(11);
  const [speed, setSpeed] = useState(50);
  const [inputValue, setInputValue] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [description, setDescription] = useState('Enter a value and press Play');
  const [frameIndex, setFrameIndex] = useState(0);
  const [totalFrames, setTotalFrames] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Data state
  const [table, setTable] = useState<(number | null)[]>(() => new Array(11).fill(null));
  const [chains, setChains] = useState<number[][]>(() => Array.from({ length: 11 }, () => []));

  // Display state from animation frames
  const [displayTable, setDisplayTable] = useState<HashAnimationFrame['table']>([]);
  const [displayChains, setDisplayChains] = useState<HashAnimationFrame['chains']>([]);
  const [currentHash, setCurrentHash] = useState(-1);

  const animationRef = useRef<number | null>(null);
  const framesRef = useRef<HashAnimationFrame[]>([]);
  const frameIdxRef = useRef(0);
  const speedRef = useRef(speed);
  const isRunningRef = useRef(false);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  // Sync display to current data when idle
  useEffect(() => {
    if (!isRunning) {
      setDisplayTable(
        table.map((v) => (v !== null ? { key: v, state: 'default' as BucketState } : null))
      );
      setDisplayChains(
        chains.map((c) => c.map((v) => ({ key: v, state: 'default' as BucketState })))
      );
      setCurrentHash(-1);
    }
  }, [table, chains, isRunning]);

  const reset = useCallback(() => {
    if (isRunningRef.current) return;
    const newTable: (number | null)[] = new Array(tableSize).fill(null);
    const newChains: number[][] = Array.from({ length: tableSize }, () => []);
    setTable(newTable);
    setChains(newChains);
    setDescription('Enter a value and press Play');
    setFrameIndex(0);
    setTotalFrames(0);
    setInputValue('');
    framesRef.current = [];
    frameIdxRef.current = 0;
  }, [tableSize]);

  useEffect(() => {
    reset();
  }, [tableSize, reset]);

  const stopAnimation = useCallback(() => {
    isRunningRef.current = false;
    setIsRunning(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const applyFinalState = useCallback(
    (frames: HashAnimationFrame[]) => {
      if (frames.length === 0) return;
      const last = frames[frames.length - 1];

      if (method === 'chaining') {
        setChains(last.chains.map((c) => c.map((e) => e.key)));
        setTable(new Array(tableSize).fill(null));
      } else {
        setTable(last.table.map((e) => (e ? e.key : null)));
        setChains(Array.from({ length: tableSize }, () => []));
      }
    },
    [method, tableSize]
  );

  const startAnimation = useCallback(() => {
    const val = parseInt(inputValue, 10);
    if (isNaN(val) || val < 0) {
      setDescription('Please enter a valid non-negative integer');
      return;
    }

    let frames: HashAnimationFrame[];
    if (operation === 'insert') {
      frames = hashInsert(table, chains, val, tableSize, method);
    } else if (operation === 'search') {
      frames = hashSearch(table, chains, val, tableSize, method);
    } else {
      frames = hashDelete(table, chains, val, tableSize, method);
    }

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
        applyFinalState(frames);
        stopAnimation();
        return;
      }

      const frame = frames[idx];
      setDisplayTable(frame.table);
      setDisplayChains(frame.chains);
      setCurrentHash(frame.currentHash);
      setDescription(frame.description);
      setLogs(prev => [...prev, frame.description]);
      setFrameIndex(idx);

      frameIdxRef.current++;
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [inputValue, operation, table, chains, tableSize, method, applyFinalState, stopAnimation]);



  const insertRandom = useCallback(() => {
    if (isRunningRef.current) return;
    const values = generateHashData(1);
    setInputValue(String(values[0]));
    setOperation('insert');
  }, []);

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const info = hashOperationInfo[method];

  return (
    <div className={styles.container}>
      {/* Controls */}
      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          <span className={styles.label}>Method</span>
          <select
            className={styles.select}
            value={method}
            onChange={(e) => {
              setMethod(e.target.value as MethodKey);
              reset();
            }}
            disabled={isRunning}
          >
            <option value="chaining">Chaining</option>
            <option value="linear-probing">Linear Probing</option>
            <option value="quadratic-probing">Quadratic Probing</option>
          </select>
        </div>

        <div className={styles.controlGroup}>
          <span className={styles.label}>Operation</span>
          <select
            className={styles.select}
            value={operation}
            onChange={(e) => setOperation(e.target.value as OperationKey)}
            disabled={isRunning}
          >
            <option value="insert">Insert</option>
            <option value="search">Search</option>
            <option value="delete">Delete</option>
          </select>
        </div>

        <div className={styles.divider} />

        <div className={styles.controlGroup}>
          <span className={styles.label}>Table Size</span>
          <select
            className={styles.select}
            value={tableSize}
            onChange={(e) => setTableSize(Number(e.target.value))}
            disabled={isRunning}
          >
            {TABLE_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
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

        <div className={styles.controlGroup}>
          <span className={styles.label}>Value</span>
          <input
            type="number"
            className={styles.numberInput}
            min={0}
            max={999}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isRunning}
            placeholder="0–999"
          />
        </div>

        {!isRunning ? (
          <button className={styles.btnPrimary} onClick={startAnimation}>
            ▶ Play
          </button>
        ) : (
          <button className={styles.btnDanger} onClick={stopAnimation}>
            ⏹ Stop
          </button>
        )}
        <button className={styles.btnSecondary} onClick={insertRandom} disabled={isRunning}>
          🎲 Random
        </button>
        <button className={styles.btnSecondary} onClick={reset} disabled={isRunning}>
          ↺ Reset
        </button>
      </div>

      {/* Info panel */}
      <div className={styles.infoPanel}>
        <div className={styles.infoLeft}>
          <h3 className={styles.infoTitle}>{info.name}</h3>
          <p className={styles.infoDesc}>{info.description}</p>
          <span className={styles.infoBadge}>{info.complexity}</span>
        </div>
        <div className={styles.infoRight}>
          <span className={styles.statusText}>{description}</span>
          {totalFrames > 0 && (
            <span className={styles.frameCounter}>
              Frame {frameIndex + 1} / {totalFrames}
            </span>
          )}
        </div>
      </div>

      {/* Visualization area */}
      <div className={styles.visualizationArea}>
        {method === 'chaining' ? (
          /* ── Chaining view ── */
          <div className={styles.chainingContainer}>
            {displayChains.map((chain, idx) => (
              <div
                key={idx}
                className={`${styles.chainRow} ${idx === currentHash ? styles.chainRowActive : ''}`}
              >
                <div className={styles.bucketIndex}>{idx}</div>
                <div className={styles.chainSlots}>
                  {chain.length === 0 ? (
                    <div className={`${styles.chainNode} ${styles.bucketEmpty}`}>∅</div>
                  ) : (
                    chain.map((entry, ci) => (
                      <div key={ci} className={styles.chainLink}>
                        {ci > 0 && <span className={styles.arrow}>→</span>}
                        <div className={`${styles.chainNode} ${bucketStateClass[entry.state]}`}>
                          {entry.key}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* ── Open addressing view ── */
          <div className={styles.openAddressingContainer}>
            {displayTable.map((entry, idx) => (
              <div
                key={idx}
                className={`${styles.slot} ${idx === currentHash ? styles.slotActive : ''}`}
              >
                <div className={styles.slotIndex}>{idx}</div>
                <div
                  className={`${styles.slotValue} ${
                    entry ? bucketStateClass[entry.state] : styles.bucketEmpty
                  }`}
                >
                  {entry ? entry.key : '—'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.bucketDefault}`} />
          Default
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.bucketHashing}`} />
          Hashing
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.bucketCollision}`} />
          Collision
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.bucketPlaced}`} />
          Placed
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.bucketSearching}`} />
          Searching
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.bucketFound}`} />
          Found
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
