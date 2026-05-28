import { useState, useEffect, useRef, useCallback } from 'react';
import {
  solveNQueens,
  solveSudoku,
  generateSudokuPuzzle,
  btAlgorithmInfo,
  BTAnimationFrame,
  BTCellState,
} from '../algorithms/backtracking';
import styles from '../styles/BacktrackingVisualizer.module.css';

type AlgorithmKey = 'nqueens' | 'sudoku';

const cellStateClass: Record<BTCellState, string> = {
  default: styles.cellDefault,
  trying: styles.cellTrying,
  placed: styles.cellPlaced,
  conflict: styles.cellConflict,
  backtracking: styles.cellBacktracking,
  solved: styles.cellSolved,
};

export default function BacktrackingVisualizer() {
  const [algorithm, setAlgorithm] = useState<AlgorithmKey>('nqueens');
  const [nQueensSize, setNQueensSize] = useState(8);
  const [speed, setSpeed] = useState(50);
  const [board, setBoard] = useState<number[][]>([]);
  const [cellStates, setCellStates] = useState<BTCellState[][]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [description, setDescription] = useState('Press Play to start visualization');
  const [frameIndex, setFrameIndex] = useState(0);
  const [totalFrames, setTotalFrames] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const [sudokuPuzzle, setSudokuPuzzle] = useState<number[][]>(() => generateSudokuPuzzle());
  const [givenCells, setGivenCells] = useState<boolean[][]>([]);

  const animationRef = useRef<number | null>(null);
  const framesRef = useRef<BTAnimationFrame[]>([]);
  const frameIdxRef = useRef(0);
  const speedRef = useRef(speed);
  const isRunningRef = useRef(false);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const initBoard = useCallback(() => {
    if (algorithm === 'nqueens') {
      const n = nQueensSize;
      setBoard(Array.from({ length: n }, () => new Array(n).fill(0)));
      setCellStates(Array.from({ length: n }, () => new Array<BTCellState>(n).fill('default')));
    } else {
      const puzzle = generateSudokuPuzzle();
      setSudokuPuzzle(puzzle);
      setGivenCells(puzzle.map((row) => row.map((v) => v !== 0)));
      setBoard(puzzle.map((row) => [...row]));
      setCellStates(
        puzzle.map((row) => row.map((v) => (v !== 0 ? 'placed' : 'default') as BTCellState))
      );
    }
    setDescription('Press Play to start visualization');
    setFrameIndex(0);
    setTotalFrames(0);
    framesRef.current = [];
    frameIdxRef.current = 0;
  }, [algorithm, nQueensSize]);

  useEffect(() => {
    initBoard();
  }, [initBoard]);

  const stopAnimation = useCallback(() => {
    isRunningRef.current = false;
    setIsRunning(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const startAnimation = useCallback(() => {
    let frames: BTAnimationFrame[];
    if (algorithm === 'nqueens') {
      frames = solveNQueens(nQueensSize);
    } else {
      frames = solveSudoku(sudokuPuzzle);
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
        stopAnimation();
        return;
      }

      const frame = frames[idx];
      setBoard(frame.board);
      setCellStates(frame.states);
      setDescription(frame.description);
      setLogs(prev => [...prev, frame.description]);
      setFrameIndex(idx);

      frameIdxRef.current++;
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [algorithm, nQueensSize, sudokuPuzzle, stopAnimation]);

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const reset = useCallback(() => {
    if (isRunningRef.current) return;
    initBoard();
  }, [initBoard]);

  const info = btAlgorithmInfo[algorithm];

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
              stopAnimation();
              setAlgorithm(e.target.value as AlgorithmKey);
            }}
            disabled={isRunning}
          >
            <option value="nqueens">N-Queens</option>
            <option value="sudoku">Sudoku</option>
          </select>
        </div>

        {algorithm === 'nqueens' && (
          <>
            <div className={styles.divider} />
            <div className={styles.controlGroup}>
              <span className={styles.label}>N</span>
              <input
                type="range"
                className={styles.slider}
                min={4}
                max={10}
                value={nQueensSize}
                onChange={(e) => setNQueensSize(Number(e.target.value))}
                disabled={isRunning}
              />
              <span className={styles.sliderValue}>{nQueensSize}</span>
            </div>
          </>
        )}

        <div className={styles.divider} />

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

        <button className={styles.btnSecondary} onClick={reset} disabled={isRunning}>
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
        <div
          className={algorithm === 'sudoku' ? styles.sudokuGrid : styles.queensGrid}
          style={
            algorithm === 'nqueens'
              ? { gridTemplateColumns: `repeat(${nQueensSize}, 1fr)`, gridTemplateRows: `repeat(${nQueensSize}, 1fr)` }
              : undefined
          }
        >
          {board.map((row, r) =>
            row.map((val, c) => {
              const state = cellStates[r]?.[c] ?? 'default';
              const isSudoku = algorithm === 'sudoku';
              const isGiven = isSudoku && givenCells[r]?.[c];

              const extraClasses: string[] = [];
              if (isSudoku) {
                if (c % 3 === 0 && c !== 0) extraClasses.push(styles.boxBorderLeft);
                if (r % 3 === 0 && r !== 0) extraClasses.push(styles.boxBorderTop);
              } else {
                // Checkerboard pattern for queens
                if ((r + c) % 2 === 1 && state === 'default') extraClasses.push(styles.cellDark);
              }

              return (
                <div
                  key={`${r}-${c}`}
                  className={`${cellStateClass[state]} ${extraClasses.join(' ')}`}
                >
                  {algorithm === 'nqueens' ? (
                    val === 1 ? <span className={styles.queen}>♛</span> : null
                  ) : (
                    val !== 0 && (
                      <span className={isGiven ? styles.givenNumber : styles.solvedNumber}>
                        {val}
                      </span>
                    )
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className={styles.statsBar}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Step:</span>
            <span className={styles.statValue}>
              {frameIndex}/{totalFrames || '—'}
            </span>
          </div>

          <div className={styles.legend}>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: 'var(--bt-trying)' }} />
              Trying
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: 'var(--bt-placed)' }} />
              Placed
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: 'var(--bt-conflict)' }} />
              Conflict
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: 'var(--bt-backtracking)' }} />
              Backtrack
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: 'var(--bt-solved)' }} />
              Solved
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
