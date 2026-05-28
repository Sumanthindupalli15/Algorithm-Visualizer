import { useState, useEffect, useRef, useCallback } from 'react';
import {
  bubbleSort,
  selectionSort,
  insertionSort,
  mergeSort,
  quickSort,
  heapSort,
  algorithmInfo,
  AnimationFrame,
  BarState,
} from '../algorithms/sorting';
import styles from '../styles/SortingVisualizer.module.css';

type AlgorithmKey = 'bubble' | 'selection' | 'insertion' | 'merge' | 'quick' | 'heap';

const algorithms: Record<AlgorithmKey, (arr: number[]) => AnimationFrame[]> = {
  bubble: bubbleSort,
  selection: selectionSort,
  insertion: insertionSort,
  merge: mergeSort,
  quick: quickSort,
  heap: heapSort,
};

const barStateClass: Record<BarState, string> = {
  default: styles.barDefault,
  comparing: styles.barComparing,
  swapping: styles.barSwapping,
  sorted: styles.barSorted,
  pivot: styles.barPivot,
};

function generateArray(size: number): number[] {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 95) + 5);
}

export default function SortingVisualizer() {
  const [algorithm, setAlgorithm] = useState<AlgorithmKey>('bubble');
  const [arraySize, setArraySize] = useState(30);
  const [speed, setSpeed] = useState(50);
  const [array, setArray] = useState<number[]>(() => generateArray(30));
  const [states, setStates] = useState<BarState[]>(() => new Array(30).fill('default'));
  const [isRunning, setIsRunning] = useState(false);
  const [comparisons, setComparisons] = useState(0);
  const [swapCount, setSwapCount] = useState(0);
  const [description, setDescription] = useState('Press Play to start visualization');
  const [frameIndex, setFrameIndex] = useState(0);
  const [totalFrames, setTotalFrames] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const animationRef = useRef<number | null>(null);
  const framesRef = useRef<AnimationFrame[]>([]);
  const frameIdxRef = useRef(0);
  const speedRef = useRef(speed);
  const isRunningRef = useRef(false);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const resetArray = useCallback(() => {
    if (isRunningRef.current) return;
    const newArr = generateArray(arraySize);
    setArray(newArr);
    setStates(new Array(arraySize).fill('default'));
    setComparisons(0);
    setSwapCount(0);
    setDescription('Press Play to start visualization');
    setFrameIndex(0);
    setTotalFrames(0);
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
    const frames = algorithms[algorithm](array);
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
      setSwapCount(frame.swaps);
      setDescription(frame.description);
      setLogs(prev => [...prev, frame.description]);
      setFrameIndex(idx);

      frameIdxRef.current++;
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [algorithm, array, stopAnimation]);

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const info = algorithmInfo[algorithm];
  const maxVal = Math.max(...array, 1);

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
            <option value="bubble">Bubble Sort</option>
            <option value="selection">Selection Sort</option>
            <option value="insertion">Insertion Sort</option>
            <option value="merge">Merge Sort</option>
            <option value="quick">Quick Sort</option>
            <option value="heap">Heap Sort</option>
          </select>
        </div>

        <div className={styles.divider} />

        <div className={styles.controlGroup}>
          <span className={styles.label}>Size</span>
          <input
            type="range"
            className={styles.slider}
            min={5}
            max={100}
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
        <div className={styles.barsContainer}>
          {array.map((value, index) => (
            <div
              key={index}
              className={barStateClass[states[index]] || styles.barDefault}
              style={{ height: `${(value / maxVal) * 100}%` }}
            >
              <span className={styles.barLabel}>{value}</span>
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
              <span className={styles.statLabel}>Swaps:</span>
              <span className={styles.statValue}>{swapCount}</span>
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
              <div className={styles.legendDot} style={{ background: 'var(--bar-default)' }} />
              Default
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: 'var(--bar-comparing)' }} />
              Comparing
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: 'var(--bar-swapping)' }} />
              Swapping
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: 'var(--bar-sorted)' }} />
              Sorted
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: 'var(--bar-pivot)' }} />
              Pivot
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
