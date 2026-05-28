import { useState, useEffect, useRef, useCallback } from 'react';
import {
  linearSearch,
  binarySearch,
  generateSortedArray,
  searchAlgorithmInfo,
  SearchAnimationFrame,
  CellState,
} from '../algorithms/searching';
import styles from '../styles/SearchingVisualizer.module.css';

type AlgorithmKey = 'linear' | 'binary';

const algorithms: Record<AlgorithmKey, (arr: number[], target: number) => SearchAnimationFrame[]> = {
  linear: linearSearch,
  binary: binarySearch,
};

const cellStateClass: Record<CellState, string> = {
  default: styles.cellDefault,
  comparing: styles.cellComparing,
  found: styles.cellFound,
  eliminated: styles.cellEliminated,
  current: styles.cellCurrent,
};

function pickRandomTarget(arr: number[]): number {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function SearchingVisualizer() {
  const [algorithm, setAlgorithm] = useState<AlgorithmKey>('linear');
  const [arraySize, setArraySize] = useState(20);
  const [speed, setSpeed] = useState(50);
  const [array, setArray] = useState<number[]>(() => generateSortedArray(20));
  const [states, setStates] = useState<CellState[]>(() => new Array(20).fill('default'));
  const [isRunning, setIsRunning] = useState(false);
  const [comparisons, setComparisons] = useState(0);
  const [description, setDescription] = useState('Press Play to start visualization');
  const [frameIndex, setFrameIndex] = useState(0);
  const [totalFrames, setTotalFrames] = useState(0);
  const [target, setTarget] = useState<number>(() => {
    const arr = generateSortedArray(20);
    return pickRandomTarget(arr);
  });
  const [low, setLow] = useState<number | undefined>();
  const [high, setHigh] = useState<number | undefined>();
  const [mid, setMid] = useState<number | undefined>();
  const [foundIndex, setFoundIndex] = useState(-1);
  const [logs, setLogs] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const animationRef = useRef<number | null>(null);
  const framesRef = useRef<SearchAnimationFrame[]>([]);
  const frameIdxRef = useRef(0);
  const speedRef = useRef(speed);
  const isRunningRef = useRef(false);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const resetArray = useCallback(() => {
    if (isRunningRef.current) return;
    const newArr = generateSortedArray(arraySize);
    setArray(newArr);
    setStates(new Array(arraySize).fill('default'));
    setComparisons(0);
    setDescription('Press Play to start visualization');
    setFrameIndex(0);
    setTotalFrames(0);
    setTarget(pickRandomTarget(newArr));
    setLow(undefined);
    setHigh(undefined);
    setMid(undefined);
    setFoundIndex(-1);
    framesRef.current = [];
    frameIdxRef.current = 0;
  }, [arraySize]);

  useEffect(() => {
    resetArray();
  }, [arraySize, resetArray]);

  const stopAnimation = useCallback(() => {
    isRunningRef.current = false;
    setIsRunning(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const startAnimation = useCallback(() => {
    const frames = algorithms[algorithm](array, target);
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
        stopAnimation();
        return;
      }

      const frame = frames[idx];
      setArray(frame.array);
      setStates(frame.states);
      setComparisons(frame.comparisons);
      setDescription(frame.description);
      setLogs(prev => [...prev, frame.description]);
      setFrameIndex(idx);
      setLow(frame.low);
      setHigh(frame.high);
      setMid(frame.mid);
      setFoundIndex(frame.foundIndex);

      frameIdxRef.current++;
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [algorithm, array, target, stopAnimation]);

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const info = searchAlgorithmInfo[algorithm];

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
              resetArray();
            }}
            disabled={isRunning}
          >
            <option value="linear">Linear Search</option>
            <option value="binary">Binary Search</option>
          </select>
        </div>

        <div className={styles.divider} />

        <div className={styles.controlGroup}>
          <span className={styles.label}>Size</span>
          <input
            type="range"
            className={styles.slider}
            min={5}
            max={50}
            value={arraySize}
            onChange={(e) => setArraySize(Number(e.target.value))}
            disabled={isRunning}
          />
          <span className={styles.sliderValue}>{arraySize}</span>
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

        <div className={styles.controlGroup}>
          <span className={styles.label}>Target</span>
          <input
            type="number"
            className={styles.targetInput}
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
            disabled={isRunning}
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

        <button className={styles.btnSecondary} onClick={resetArray} disabled={isRunning}>
          ↻ New Array
        </button>
      </div>

      {/* Info panel */}
      <div className={styles.infoPanel}>
        <span className={styles.infoTitle}>
          {info.name}
          <span className={styles.complexityBadge}>Time: {info.time}</span>
          <span className={styles.complexityBadge}>Space: {info.space}</span>
        </span>
        <p className={styles.infoText}>{info.description}</p>
      </div>

      {/* Visualization */}
      <div className={styles.visualization}>
        <div className={styles.cellsContainer}>
          {array.map((value, index) => (
            <div key={index} className={styles.cellWrapper}>
              <div className={cellStateClass[states[index]] || styles.cellDefault}>
                <span className={styles.cellValue}>{value}</span>
              </div>
              <div className={styles.cellIndex}>{index}</div>
              {algorithm === 'binary' && (
                <div className={styles.pointerLabels}>
                  {low === index && <span className={styles.pointerLow}>L</span>}
                  {mid === index && <span className={styles.pointerMid}>M</span>}
                  {high === index && <span className={styles.pointerHigh}>H</span>}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className={styles.statsBar}>
          <div style={{ display: 'flex', gap: 24 }}>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Comparisons:</span>
              <span className={styles.statValue}>{comparisons}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Target:</span>
              <span className={styles.statValue}>{target}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Result:</span>
              <span className={styles.statValue}>
                {foundIndex >= 0 ? `Found at index ${foundIndex}` : '—'}
              </span>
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
              <div className={styles.legendDot} style={{ background: 'var(--cell-default)' }} />
              Default
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: 'var(--cell-comparing)' }} />
              Comparing
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: 'var(--cell-found)' }} />
              Found
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: 'var(--cell-eliminated)' }} />
              Eliminated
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
