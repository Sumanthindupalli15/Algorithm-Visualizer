export type BTCellState = 'default' | 'trying' | 'placed' | 'conflict' | 'backtracking' | 'solved';

export interface BTAnimationFrame {
  board: number[][];
  states: BTCellState[][];
  description: string;
  algorithm: string;
  step: number;
}

function createFrame(
  board: number[][],
  states: BTCellState[][],
  description: string,
  algorithm: string,
  step: number
): BTAnimationFrame {
  return {
    board: board.map((row) => [...row]),
    states: states.map((row) => [...row]),
    description,
    algorithm,
    step,
  };
}

function makeStates(rows: number, cols: number, fill: BTCellState = 'default'): BTCellState[][] {
  return Array.from({ length: rows }, () => new Array(cols).fill(fill));
}

// ─── N-Queens ───────────────────────────────────────────────

function isQueenSafe(board: number[][], row: number, col: number, n: number): boolean {
  for (let i = 0; i < row; i++) {
    if (board[i][col] === 1) return false;
  }
  for (let i = row - 1, j = col - 1; i >= 0 && j >= 0; i--, j--) {
    if (board[i][j] === 1) return false;
  }
  for (let i = row - 1, j = col + 1; i >= 0 && j < n; i--, j++) {
    if (board[i][j] === 1) return false;
  }
  return true;
}

function getConflictCells(board: number[][], row: number, col: number, n: number): [number, number][] {
  const conflicts: [number, number][] = [];
  for (let i = 0; i < row; i++) {
    if (board[i][col] === 1) conflicts.push([i, col]);
  }
  for (let i = row - 1, j = col - 1; i >= 0 && j >= 0; i--, j--) {
    if (board[i][j] === 1) conflicts.push([i, j]);
  }
  for (let i = row - 1, j = col + 1; i >= 0 && j < n; i--, j++) {
    if (board[i][j] === 1) conflicts.push([i, j]);
  }
  return conflicts;
}

export function solveNQueens(n: number): BTAnimationFrame[] {
  const frames: BTAnimationFrame[] = [];
  const board = Array.from({ length: n }, () => new Array(n).fill(0));
  let step = 0;

  function statesFromBoard(): BTCellState[][] {
    const s = makeStates(n, n);
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++)
        if (board[r][c] === 1) s[r][c] = 'placed';
    return s;
  }

  frames.push(createFrame(board, makeStates(n, n), `Starting N-Queens (N=${n})`, 'N-Queens', step++));

  function solve(row: number): boolean {
    if (row === n) {
      const s = statesFromBoard();
      for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++)
          if (board[r][c] === 1) s[r][c] = 'solved';
      frames.push(createFrame(board, s, `Solution found! All ${n} queens placed.`, 'N-Queens', step++));
      return true;
    }

    for (let col = 0; col < n; col++) {
      // Show trying
      const tryStates = statesFromBoard();
      tryStates[row][col] = 'trying';
      frames.push(createFrame(board, tryStates, `Trying queen at row ${row + 1}, col ${col + 1}`, 'N-Queens', step++));

      if (isQueenSafe(board, row, col, n)) {
        board[row][col] = 1;
        const placedStates = statesFromBoard();
        frames.push(createFrame(board, placedStates, `Placed queen at row ${row + 1}, col ${col + 1}`, 'N-Queens', step++));

        if (solve(row + 1)) return true;

        // Backtrack
        board[row][col] = 0;
        const btStates = statesFromBoard();
        btStates[row][col] = 'backtracking';
        frames.push(createFrame(board, btStates, `Backtracking: removed queen from row ${row + 1}, col ${col + 1}`, 'N-Queens', step++));
      } else {
        // Show conflict
        const conflictStates = statesFromBoard();
        conflictStates[row][col] = 'conflict';
        const conflicts = getConflictCells(board, row, col, n);
        for (const [cr, cc] of conflicts) conflictStates[cr][cc] = 'conflict';
        frames.push(createFrame(board, conflictStates, `Conflict at row ${row + 1}, col ${col + 1}`, 'N-Queens', step++));
      }
    }
    return false;
  }

  solve(0);
  return frames;
}

// ─── Sudoku ─────────────────────────────────────────────────

function isSudokuSafe(board: number[][], row: number, col: number, num: number): boolean {
  for (let c = 0; c < 9; c++) if (board[row][c] === num) return false;
  for (let r = 0; r < 9; r++) if (board[r][col] === num) return false;
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++)
    for (let c = bc; c < bc + 3; c++)
      if (board[r][c] === num) return false;
  return true;
}

function getSudokuConflicts(board: number[][], row: number, col: number, num: number): [number, number][] {
  const conflicts: [number, number][] = [];
  for (let c = 0; c < 9; c++) if (board[row][c] === num) conflicts.push([row, c]);
  for (let r = 0; r < 9; r++) if (board[r][col] === num) conflicts.push([r, col]);
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++)
    for (let c = bc; c < bc + 3; c++)
      if (board[r][c] === num && (r !== row || c !== col)) conflicts.push([r, c]);
  return conflicts;
}

export function solveSudoku(initial: number[][]): BTAnimationFrame[] {
  const frames: BTAnimationFrame[] = [];
  const board = initial.map((row) => [...row]);
  const given = initial.map((row) => row.map((v) => v !== 0));
  let step = 0;

  function statesFromBoard(): BTCellState[][] {
    const s = makeStates(9, 9);
    for (let r = 0; r < 9; r++)
      for (let c = 0; c < 9; c++)
        if (board[r][c] !== 0) s[r][c] = given[r][c] ? 'placed' : 'solved';
    return s;
  }

  frames.push(createFrame(board, statesFromBoard(), 'Starting Sudoku Solver', 'Sudoku', step++));

  function findEmpty(): [number, number] | null {
    for (let r = 0; r < 9; r++)
      for (let c = 0; c < 9; c++)
        if (board[r][c] === 0) return [r, c];
    return null;
  }

  function solve(): boolean {
    const cell = findEmpty();
    if (!cell) {
      const s = makeStates(9, 9, 'solved');
      for (let r = 0; r < 9; r++)
        for (let c = 0; c < 9; c++)
          if (given[r][c]) s[r][c] = 'placed';
      frames.push(createFrame(board, s, 'Sudoku solved!', 'Sudoku', step++));
      return true;
    }

    const [row, col] = cell;

    for (let num = 1; num <= 9; num++) {
      // Show trying
      const tryStates = statesFromBoard();
      tryStates[row][col] = 'trying';
      board[row][col] = num;
      frames.push(createFrame(board, tryStates, `Trying ${num} at row ${row + 1}, col ${col + 1}`, 'Sudoku', step++));
      board[row][col] = 0;

      if (isSudokuSafe(board, row, col, num)) {
        board[row][col] = num;
        const placedStates = statesFromBoard();
        placedStates[row][col] = 'solved';
        frames.push(createFrame(board, placedStates, `Placed ${num} at row ${row + 1}, col ${col + 1}`, 'Sudoku', step++));

        if (solve()) return true;

        board[row][col] = 0;
      } else {
        // Show conflict
        const conflicts = getSudokuConflicts(board, row, col, num);
        const conflictStates = statesFromBoard();
        conflictStates[row][col] = 'conflict';
        for (const [cr, cc] of conflicts) conflictStates[cr][cc] = 'conflict';
        frames.push(createFrame(board, conflictStates, `Conflict: ${num} at row ${row + 1}, col ${col + 1}`, 'Sudoku', step++));
      }
    }

    // Backtrack
    const btStates = statesFromBoard();
    btStates[row][col] = 'backtracking';
    frames.push(createFrame(board, btStates, `Backtracking from row ${row + 1}, col ${col + 1}`, 'Sudoku', step++));

    return false;
  }

  solve();
  return frames;
}

// ─── Sudoku Puzzle Generator ────────────────────────────────

export function generateSudokuPuzzle(): number[][] {
  const board = Array.from({ length: 9 }, () => new Array(9).fill(0));

  function fillBoard(board: number[][]): boolean {
    const cell = findEmptyCell(board);
    if (!cell) return true;
    const [row, col] = cell;
    const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const num of nums) {
      if (isSudokuSafe(board, row, col, num)) {
        board[row][col] = num;
        if (fillBoard(board)) return true;
        board[row][col] = 0;
      }
    }
    return false;
  }

  function findEmptyCell(b: number[][]): [number, number] | null {
    for (let r = 0; r < 9; r++)
      for (let c = 0; c < 9; c++)
        if (b[r][c] === 0) return [r, c];
    return null;
  }

  function shuffle<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  fillBoard(board);

  // Remove cells, keeping ~35 given cells
  const cellsToRemove = 81 - 35;
  const positions = shuffle(
    Array.from({ length: 81 }, (_, i) => [Math.floor(i / 9), i % 9] as [number, number])
  );
  let removed = 0;
  for (const [r, c] of positions) {
    if (removed >= cellsToRemove) break;
    board[r][c] = 0;
    removed++;
  }

  return board;
}

// ─── Algorithm Info ─────────────────────────────────────────

export const btAlgorithmInfo: Record<string, { name: string; time: string; description: string }> = {
  nqueens: {
    name: 'N-Queens',
    time: 'O(N!)',
    description:
      'Place N queens on an N×N chessboard so that no two queens threaten each other. Uses backtracking to try each column in each row, pruning invalid placements.',
  },
  sudoku: {
    name: 'Sudoku Solver',
    time: 'O(9^(n²))',
    description:
      'Fill a 9×9 grid so every row, column, and 3×3 box contains digits 1–9. Uses backtracking to try each digit and prune invalid placements.',
  },
};
