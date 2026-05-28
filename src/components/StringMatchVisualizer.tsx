import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  StringMatchFrame,
  CharState,
  naiveSearch,
  kmpSearch,
  rabinKarpSearch,
  stringAlgorithmInfo,
} from '../algorithms/stringmatch';
import styles from '../styles/StringMatchVisualizer.module.css';

const algorithms: Record<string, (text: string, pattern: string) => StringMatchFrame[]> = {
  naive: naiveSearch,
  kmp: kmpSearch,
  rabinKarp: rabinKarpSearch,
};

const stateColor: Record<CharState, string> = {
  default: '#e0e0e0',
  comparing: '#ffd54f',
  matched: '#66bb6a',
  mismatched: '#ef5350',
  found: '#00e676',
  pattern: '#90caf9',
};

export default function StringMatchVisualizer() {
  const [algorithm, setAlgorithm] = useState('naive');
  const [text, setText] = useState('ABABDABACDABABCABAB');
  const [pattern, setPattern] = useState('ABABCABAB');
  const [speed, setSpeed] = useState(500);
  const [frames, setFrames] = useState<StringMatchFrame[]>([]);
  const [frameIndex, setFrameIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const playingRef = useRef(false);
  const frameIndexRef = useRef(0);
  const framesRef = useRef<StringMatchFrame[]>([]);
  const lastTimeRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const speedRef = useRef(speed);

  useEffect(() => { speedRef.current = speed; }, [speed]);

  const generateFrames = useCallback(() => {
    const fn = algorithms[algorithm];
    const f = fn(text, pattern);
    setFrames(f);
    framesRef.current = f;
    setFrameIndex(0);
    frameIndexRef.current = 0;
    setPlaying(false);
    playingRef.current = false;
    setLogs([]);
  }, [algorithm, text, pattern]);

  useEffect(() => { generateFrames(); }, [generateFrames]);

  const animate = useCallback((timestamp: number) => {
    if (!playingRef.current) return;
    if (timestamp - lastTimeRef.current >= speedRef.current) {
      lastTimeRef.current = timestamp;
      const next = frameIndexRef.current + 1;
      if (next >= framesRef.current.length) {
        playingRef.current = false;
        setPlaying(false);
        return;
      }
      frameIndexRef.current = next;
      setFrameIndex(next);
    }
    rafRef.current = requestAnimationFrame(animate);
  }, []);

  const handlePlay = () => {
    if (playing) {
      playingRef.current = false;
      setPlaying(false);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }
    if (frameIndexRef.current >= framesRef.current.length - 1) {
      frameIndexRef.current = 0;
      setFrameIndex(0);
    }
    playingRef.current = true;
    setPlaying(true);
    lastTimeRef.current = performance.now();
    rafRef.current = requestAnimationFrame(animate);
  };

  const handleReset = () => {
    playingRef.current = false;
    setPlaying(false);
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setFrameIndex(0);
    frameIndexRef.current = 0;
    setLogs([]);
  };

  useEffect(() => {
    if (frames.length > 0 && frameIndex < frames.length) {
      const desc = frames[frameIndex].description;
      setLogs(prev => {
        if (prev.length === 0 || prev[prev.length - 1] !== desc) {
          return [...prev, desc];
        }
        return prev;
      });
    }
  }, [frameIndex, frames]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const frame: StringMatchFrame | null = frames[frameIndex] ?? null;
  const info = stringAlgorithmInfo[algorithm];

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>String Pattern Matching Visualizer</h2>

      {/* Algorithm Info */}
      {info && (
        <div className={styles.infoBox}>
          <strong>{info.name}</strong> — Time: {info.time} | Space: {info.space}
          <p>{info.description}</p>
        </div>
      )}

      {/* Controls */}
      <div className={styles.controls}>
        <label>
          Algorithm:
          <select value={algorithm} onChange={e => setAlgorithm(e.target.value)}>
            {Object.entries(stringAlgorithmInfo).map(([key, val]) => (
              <option key={key} value={key}>{val.name}</option>
            ))}
          </select>
        </label>
        <label>
          Text:
          <input
            type="text"
            value={text}
            onChange={e => setText(e.target.value.toUpperCase())}
            className={styles.textInput}
          />
        </label>
        <label>
          Pattern:
          <input
            type="text"
            value={pattern}
            onChange={e => setPattern(e.target.value.toUpperCase())}
            className={styles.patternInput}
          />
        </label>
        <label>
          Speed: {speed}ms
          <input
            type="range"
            min={50}
            max={2000}
            step={50}
            value={speed}
            onChange={e => setSpeed(Number(e.target.value))}
          />
        </label>
        <button onClick={handlePlay}>{playing ? 'Pause' : 'Play'}</button>
        <button onClick={handleReset}>Reset</button>
      </div>

      {/* Frame scrubber */}
      {frames.length > 0 && (
        <div className={styles.scrubber}>
          <input
            type="range"
            min={0}
            max={frames.length - 1}
            value={frameIndex}
            onChange={e => {
              const idx = Number(e.target.value);
              setFrameIndex(idx);
              frameIndexRef.current = idx;
            }}
            className={styles.scrubberRange}
          />
          <span>Frame {frameIndex + 1} / {frames.length}</span>
        </div>
      )}

      {/* Visualization */}
      {frame && (
        <div className={styles.visualization}>
          {/* Description */}
          <div className={styles.description}>{frame.description}</div>
          <div className={styles.comparisons}>Comparisons: {frame.comparisons}</div>

          {/* Hash values for Rabin-Karp */}
          {frame.hashText !== undefined && (
            <div className={styles.hashInfo}>
              Hash(text window): <strong>{frame.hashText}</strong> | Hash(pattern): <strong>{frame.hashPattern}</strong>
            </div>
          )}

          {/* Text row */}
          <div className={styles.rowLabel}>Text:</div>
          <div className={styles.charRow}>
            {frame.text.split('').map((ch, i) => (
              <div
                key={`t-${i}`}
                className={styles.charBox}
                style={{ backgroundColor: stateColor[frame.textStates[i] || 'default'] }}
              >
                <span className={styles.charIndex}>{i}</span>
                <span className={styles.charValue}>{ch}</span>
              </div>
            ))}
          </div>

          {/* Pattern row aligned with offset */}
          {frame.text.length > 0 && (
            <>
              <div className={styles.rowLabel}>Pattern (offset {frame.patternOffset}):</div>
              <div className={styles.charRow}>
                {Array.from({ length: frame.patternOffset }).map((_, i) => (
                  <div key={`spacer-${i}`} className={styles.charBoxSpacer} />
                ))}
                {frame.pattern.split('').map((ch, j) => (
                  <div
                    key={`p-${j}`}
                    className={styles.charBox}
                    style={{ backgroundColor: stateColor[frame.patternStates[j] || 'pattern'] }}
                  >
                    <span className={styles.charIndex}>{j}</span>
                    <span className={styles.charValue}>{ch}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* LPS table for KMP */}
          {frame.lpsTable && (
            <div className={styles.lpsSection}>
              <div className={styles.rowLabel}>LPS Table:</div>
              <div className={styles.charRow}>
                {frame.pattern.split('').map((ch, i) => (
                  <div
                    key={`lps-${i}`}
                    className={styles.charBox}
                    style={{
                      backgroundColor: frame.lpsStates
                        ? stateColor[frame.lpsStates[i] || 'default']
                        : stateColor.default,
                    }}
                  >
                    <span className={styles.charIndex}>{ch}</span>
                    <span className={styles.charValue}>{frame.lpsTable![i]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Legend */}
      <div className={styles.legend}>
        {Object.entries(stateColor).map(([state, color]) => (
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
