import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  DPAnimationFrame,
  fibonacciDP,
  coinChange,
  knapsack01,
  longestCommonSubsequence,
  dpAlgorithmInfo,
} from '../algorithms/dp';
import styles from '../styles/DPVisualizer.module.css';

type DPAlgorithm = 'fibonacci' | 'coinChange' | 'knapsack' | 'lcs';

const CELL_STATE_COLORS: Record<string, string> = {
  default: '#2a2a3e',
  computing: '#f59e0b',
  computed: '#3b82f6',
  current: '#10b981',
  optimal: '#ef4444',
  comparing: '#8b5cf6',
};

function generateKnapsackItems(count: number): { weights: number[]; values: number[] } {
  const weights: number[] = [];
  const values: number[] = [];
  for (let i = 0; i < count; i++) {
    weights.push(Math.floor(Math.random() * 8) + 1);
    values.push(Math.floor(Math.random() * 15) + 1);
  }
  return { weights, values };
}

export default function DPVisualizer() {
  const [algorithm, setAlgorithm] = useState<DPAlgorithm>('fibonacci');
  const [frames, setFrames] = useState<DPAnimationFrame[]>([]);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [logs, setLogs] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Algorithm-specific inputs
  const [fibN, setFibN] = useState(10);
  const [coins, setCoins] = useState('1,5,10,25');
  const [coinAmount, setCoinAmount] = useState(11);
  const [knapsackCapacity, setKnapsackCapacity] = useState(10);
  const [knapsackItems, setKnapsackItems] = useState(() => generateKnapsackItems(4));
  const [lcsStr1, setLcsStr1] = useState('ABCBDAB');
  const [lcsStr2, setLcsStr2] = useState('BDCAB');

  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const generateFrames = useCallback(() => {
    let newFrames: DPAnimationFrame[] = [];
    switch (algorithm) {
      case 'fibonacci':
        newFrames = fibonacciDP(fibN);
        break;
      case 'coinChange': {
        const parsedCoins = coins.split(',').map(c => parseInt(c.trim(), 10)).filter(c => !isNaN(c) && c > 0);
        if (parsedCoins.length === 0) return;
        newFrames = coinChange(parsedCoins, coinAmount);
        break;
      }
      case 'knapsack':
        newFrames = knapsack01(knapsackItems.weights, knapsackItems.values, knapsackCapacity);
        break;
      case 'lcs':
        if (lcsStr1.length === 0 || lcsStr2.length === 0) return;
        newFrames = longestCommonSubsequence(lcsStr1.slice(0, 12), lcsStr2.slice(0, 12));
        break;
    }
    setFrames(newFrames);
    setCurrentFrame(0);
    setIsPlaying(false);
    setLogs([]);
  }, [algorithm, fibN, coins, coinAmount, knapsackCapacity, knapsackItems, lcsStr1, lcsStr2]);

  useEffect(() => {
    generateFrames();
  }, [generateFrames]);

  const animate = useCallback((timestamp: number) => {
    if (timestamp - lastTimeRef.current >= speed) {
      lastTimeRef.current = timestamp;
      setCurrentFrame(prev => {
        if (prev >= frames.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }
    animationRef.current = requestAnimationFrame(animate);
  }, [speed, frames.length]);

  useEffect(() => {
    if (isPlaying) {
      lastTimeRef.current = performance.now();
      animationRef.current = requestAnimationFrame(animate);
    }
    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, animate]);

  useEffect(() => {
    if (frames.length > 0 && currentFrame < frames.length) {
      const desc = frames[currentFrame].description;
      setLogs(prev => {
        if (prev.length === 0 || prev[prev.length - 1] !== desc) {
          return [...prev, desc];
        }
        return prev;
      });
    }
  }, [currentFrame, frames]);

  const handlePlay = () => {
    if (currentFrame >= frames.length - 1) {
      setCurrentFrame(0);
    }
    setIsPlaying(true);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentFrame(0);
    setLogs([]);
  };

  const handleRegenerateKnapsack = () => {
    setKnapsackItems(generateKnapsackItems(4));
  };

  const frame = frames[currentFrame];
  const info = dpAlgorithmInfo[algorithm];

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Dynamic Programming Visualizer</h1>

      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          <label className={styles.label}>Algorithm</label>
          <select
            className={styles.select}
            value={algorithm}
            onChange={e => setAlgorithm(e.target.value as DPAlgorithm)}
          >
            <option value="fibonacci">Fibonacci</option>
            <option value="coinChange">Coin Change</option>
            <option value="knapsack">0/1 Knapsack</option>
            <option value="lcs">Longest Common Subsequence</option>
          </select>
        </div>

        {algorithm === 'fibonacci' && (
          <div className={styles.controlGroup}>
            <label className={styles.label}>n = {fibN}</label>
            <input
              type="range"
              min={5}
              max={20}
              value={fibN}
              onChange={e => setFibN(Number(e.target.value))}
              className={styles.slider}
            />
          </div>
        )}

        {algorithm === 'coinChange' && (
          <>
            <div className={styles.controlGroup}>
              <label className={styles.label}>Coins</label>
              <input
                type="text"
                value={coins}
                onChange={e => setCoins(e.target.value)}
                className={styles.input}
                placeholder="e.g. 1,5,10,25"
              />
            </div>
            <div className={styles.controlGroup}>
              <label className={styles.label}>Amount = {coinAmount}</label>
              <input
                type="range"
                min={1}
                max={30}
                value={coinAmount}
                onChange={e => setCoinAmount(Number(e.target.value))}
                className={styles.slider}
              />
            </div>
          </>
        )}

        {algorithm === 'knapsack' && (
          <>
            <div className={styles.controlGroup}>
              <label className={styles.label}>Capacity = {knapsackCapacity}</label>
              <input
                type="range"
                min={5}
                max={20}
                value={knapsackCapacity}
                onChange={e => setKnapsackCapacity(Number(e.target.value))}
                className={styles.slider}
              />
            </div>
            <button className={styles.button} onClick={handleRegenerateKnapsack}>
              New Items
            </button>
            <div className={styles.itemsList}>
              {knapsackItems.weights.map((w, i) => (
                <span key={i} className={styles.itemBadge}>
                  Item {i + 1}: w={w}, v={knapsackItems.values[i]}
                </span>
              ))}
            </div>
          </>
        )}

        {algorithm === 'lcs' && (
          <>
            <div className={styles.controlGroup}>
              <label className={styles.label}>String 1</label>
              <input
                type="text"
                value={lcsStr1}
                onChange={e => setLcsStr1(e.target.value.toUpperCase())}
                className={styles.input}
                maxLength={12}
              />
            </div>
            <div className={styles.controlGroup}>
              <label className={styles.label}>String 2</label>
              <input
                type="text"
                value={lcsStr2}
                onChange={e => setLcsStr2(e.target.value.toUpperCase())}
                className={styles.input}
                maxLength={12}
              />
            </div>
          </>
        )}

        <div className={styles.controlGroup}>
          <label className={styles.label}>Speed</label>
          <input
            type="range"
            min={50}
            max={1000}
            step={50}
            value={1050 - speed}
            onChange={e => setSpeed(1050 - Number(e.target.value))}
            className={styles.slider}
          />
        </div>

        <div className={styles.buttonGroup}>
          <button className={styles.button} onClick={handlePlay} disabled={isPlaying || frames.length === 0}>
            Play
          </button>
          <button className={styles.button} onClick={() => setIsPlaying(false)} disabled={!isPlaying}>
            Pause
          </button>
          <button className={styles.button} onClick={handleReset}>
            Reset
          </button>
        </div>
      </div>

      {info && (
        <div className={styles.infoPanel}>
          <h3>{info.name}</h3>
          <p>{info.description}</p>
          <div className={styles.infoRow}>
            <span className={styles.infoBadge}>Time: {info.time}</span>
            <span className={styles.infoBadge}>Space: {info.space}</span>
          </div>
          <div className={styles.recurrence}>
            <strong>Recurrence:</strong> <code>{info.recurrence}</code>
          </div>
        </div>
      )}

      <div className={styles.visualization}>
        {frame && (
          <>
            <p className={styles.description}>{frame.description}</p>
            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{ width: `${((currentFrame + 1) / frames.length) * 100}%` }}
              />
            </div>
            <span className={styles.frameCount}>
              Frame {currentFrame + 1} / {frames.length}
            </span>

            {frame.table1D && (
              <div className={styles.table1DWrapper}>
                <div className={styles.table1D}>
                  {frame.table1D.map((cell, i) => (
                    <div key={i} className={styles.cell1DContainer}>
                      <div className={styles.cellIndex}>{i}</div>
                      <div
                        className={styles.cell1D}
                        style={{ backgroundColor: CELL_STATE_COLORS[cell.state] }}
                      >
                        {cell.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {frame.table2D && (
              <div className={styles.table2DWrapper}>
                <table className={styles.table2D}>
                  <thead>
                    <tr>
                      <th className={styles.headerCell}></th>
                      {frame.table2D[0].map((_, j) => (
                        <th key={j} className={styles.headerCell}>
                          {algorithm === 'lcs' && frame.str2
                            ? j === 0 ? '' : frame.str2[j - 1]
                            : j}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {frame.table2D.map((row, i) => (
                      <tr key={i}>
                        <th className={styles.headerCell}>
                          {algorithm === 'lcs' && frame.str1
                            ? i === 0 ? '' : frame.str1[i - 1]
                            : algorithm === 'knapsack'
                              ? i === 0 ? '0' : `Item ${i}`
                              : i}
                        </th>
                        {row.map((cell, j) => (
                          <td
                            key={j}
                            className={styles.cell2D}
                            style={{ backgroundColor: CELL_STATE_COLORS[cell.state] }}
                          >
                            {cell.value}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      <div className={styles.legend}>
        {Object.entries(CELL_STATE_COLORS).map(([state, color]) => (
          <div key={state} className={styles.legendItem}>
            <div className={styles.legendSwatch} style={{ backgroundColor: color }} />
            <span>{state}</span>
          </div>
        ))}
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
