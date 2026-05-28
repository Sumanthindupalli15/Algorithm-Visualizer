export type DPCellState = 'default' | 'computing' | 'computed' | 'current' | 'optimal' | 'comparing';

export interface DPAnimationFrame {
  table1D?: { value: number | string; state: DPCellState }[];
  table2D?: { value: number | string; state: DPCellState }[][];
  description: string;
  algorithm: string;
  str1?: string;
  str2?: string;
}

export function fibonacciDP(n: number): DPAnimationFrame[] {
  const frames: DPAnimationFrame[] = [];
  const dp: number[] = new Array(n + 1).fill(0);

  const snapshot = (highlight: number, desc: string): DPAnimationFrame => ({
    table1D: dp.map((v, i) => ({
      value: v,
      state: i === highlight ? 'current' : i < highlight ? 'computed' : 'default',
    })),
    description: desc,
    algorithm: 'fibonacci',
  });

  dp[0] = 0;
  dp[1] = 1;
  frames.push(snapshot(0, 'Base case: F(0) = 0'));
  frames.push(snapshot(1, 'Base case: F(1) = 1'));

  for (let i = 2; i <= n; i++) {
    // Show computing state
    const computingFrame: DPAnimationFrame = {
      table1D: dp.map((v, idx) => ({
        value: idx === i ? '?' : v,
        state: idx === i ? 'computing' : idx === i - 1 || idx === i - 2 ? 'comparing' : idx < i ? 'computed' : 'default',
      })),
      description: `Computing F(${i}) = F(${i - 1}) + F(${i - 2}) = ${dp[i - 1]} + ${dp[i - 2]}`,
      algorithm: 'fibonacci',
    };
    frames.push(computingFrame);

    dp[i] = dp[i - 1] + dp[i - 2];
    frames.push(snapshot(i, `F(${i}) = ${dp[i]}`));
  }

  // Final frame highlighting the answer
  frames.push({
    table1D: dp.map((v, i) => ({
      value: v,
      state: i === n ? 'optimal' : 'computed',
    })),
    description: `Result: F(${n}) = ${dp[n]}`,
    algorithm: 'fibonacci',
  });

  return frames;
}

export function coinChange(coins: number[], amount: number): DPAnimationFrame[] {
  const frames: DPAnimationFrame[] = [];
  const dp: number[] = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;

  const snapshot = (highlight: number, desc: string, comparingIdx?: number): DPAnimationFrame => ({
    table1D: dp.map((v, i) => ({
      value: v === Infinity ? '∞' : v,
      state: i === highlight ? 'current' : i === comparingIdx ? 'comparing' : i < highlight && v !== Infinity ? 'computed' : i === 0 ? 'computed' : 'default',
    })),
    description: desc,
    algorithm: 'coinChange',
  });

  frames.push(snapshot(0, `Base case: dp[0] = 0 (0 coins needed for amount 0). Coins: [${coins.join(', ')}]`));

  for (let i = 1; i <= amount; i++) {
    // Show computing state
    frames.push({
      table1D: dp.map((v, idx) => ({
        value: idx === i ? '?' : v === Infinity ? '∞' : v,
        state: idx === i ? 'computing' : idx < i && v !== Infinity ? 'computed' : idx === 0 ? 'computed' : 'default',
      })),
      description: `Computing dp[${i}]: checking each coin`,
      algorithm: 'coinChange',
    });

    for (const coin of coins) {
      if (coin <= i && dp[i - coin] + 1 < dp[i]) {
        dp[i] = dp[i - coin] + 1;
        frames.push(snapshot(i, `dp[${i}] = dp[${i - coin}] + 1 = ${dp[i]} (using coin ${coin})`, i - coin));
      }
    }

    frames.push(snapshot(i, dp[i] === Infinity ? `dp[${i}] = ∞ (no solution)` : `dp[${i}] = ${dp[i]}`));
  }

  // Final frame
  frames.push({
    table1D: dp.map((v, i) => ({
      value: v === Infinity ? '∞' : v,
      state: i === amount ? 'optimal' : v !== Infinity ? 'computed' : 'default',
    })),
    description: dp[amount] === Infinity
      ? `No solution: cannot make amount ${amount} with coins [${coins.join(', ')}]`
      : `Result: minimum ${dp[amount]} coin(s) to make amount ${amount}`,
    algorithm: 'coinChange',
  });

  return frames;
}

export function knapsack01(weights: number[], values: number[], capacity: number): DPAnimationFrame[] {
  const frames: DPAnimationFrame[] = [];
  const n = weights.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));

  const snapshot2D = (row: number, col: number, desc: string, comparingCells?: [number, number][]): DPAnimationFrame => ({
    table2D: dp.map((r, i) =>
      r.map((v, j) => ({
        value: v,
        state:
          i === row && j === col ? 'current'
          : comparingCells?.some(([cr, cc]) => cr === i && cc === j) ? 'comparing'
          : (i < row || (i === row && j < col)) ? 'computed'
          : 'default',
      }))
    ),
    description: desc,
    algorithm: 'knapsack',
  });

  frames.push(snapshot2D(0, 0, `Initialize: ${n} items, capacity ${capacity}. Weights: [${weights.join(', ')}], Values: [${values.join(', ')}]`));

  for (let i = 1; i <= n; i++) {
    for (let w = 1; w <= capacity; w++) {
      if (weights[i - 1] > w) {
        dp[i][w] = dp[i - 1][w];
        frames.push(snapshot2D(i, w,
          `Item ${i} (w=${weights[i - 1]}, v=${values[i - 1]}) too heavy for capacity ${w}. dp[${i}][${w}] = dp[${i - 1}][${w}] = ${dp[i][w]}`,
          [[i - 1, w]]
        ));
      } else {
        const withoutItem = dp[i - 1][w];
        const withItem = dp[i - 1][w - weights[i - 1]] + values[i - 1];

        // Show comparison
        frames.push({
          table2D: dp.map((r, ri) =>
            r.map((v, ci) => ({
              value: ri === i && ci === w ? '?' : v,
              state:
                ri === i && ci === w ? 'computing'
                : (ri === i - 1 && ci === w) || (ri === i - 1 && ci === w - weights[i - 1]) ? 'comparing'
                : (ri < i || (ri === i && ci < w)) ? 'computed'
                : 'default',
            }))
          ),
          description: `Item ${i}: skip=${withoutItem}, take=${withItem} (dp[${i - 1}][${w - weights[i - 1]}]+${values[i - 1]})`,
          algorithm: 'knapsack',
        });

        dp[i][w] = Math.max(withoutItem, withItem);
        frames.push(snapshot2D(i, w,
          `dp[${i}][${w}] = max(${withoutItem}, ${withItem}) = ${dp[i][w]}`,
          [[i - 1, w], [i - 1, w - weights[i - 1]]]
        ));
      }
    }
  }

  // Backtrack to find optimal items
  const selectedItems: boolean[] = new Array(n).fill(false);
  let w = capacity;
  for (let i = n; i > 0; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      selectedItems[i - 1] = true;
      w -= weights[i - 1];
    }
  }

  frames.push({
    table2D: dp.map((r, i) =>
      r.map((v, j) => ({
        value: v,
        state: i === n && j === capacity ? 'optimal' : 'computed',
      }))
    ),
    description: `Result: max value = ${dp[n][capacity]}. Items selected: ${selectedItems.map((s, i) => s ? `Item ${i + 1}` : '').filter(Boolean).join(', ')}`,
    algorithm: 'knapsack',
  });

  return frames;
}

export function longestCommonSubsequence(str1: string, str2: string): DPAnimationFrame[] {
  const frames: DPAnimationFrame[] = [];
  const m = str1.length;
  const n = str2.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  const snapshot2D = (row: number, col: number, desc: string, comparingCells?: [number, number][]): DPAnimationFrame => ({
    table2D: dp.map((r, i) =>
      r.map((v, j) => ({
        value: v,
        state:
          i === row && j === col ? 'current'
          : comparingCells?.some(([cr, cc]) => cr === i && cc === j) ? 'comparing'
          : (i < row || (i === row && j < col)) ? 'computed'
          : 'default',
      }))
    ),
    description: desc,
    algorithm: 'lcs',
    str1,
    str2,
  });

  frames.push(snapshot2D(0, 0, `Finding LCS of "${str1}" and "${str2}". Table initialized with zeros.`));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (str1[i - 1] === str2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
        frames.push(snapshot2D(i, j,
          `'${str1[i - 1]}' == '${str2[j - 1]}': dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1 = ${dp[i][j]}`,
          [[i - 1, j - 1]]
        ));
      } else {
        // Show comparison
        frames.push({
          table2D: dp.map((r, ri) =>
            r.map((v, ci) => ({
              value: ri === i && ci === j ? '?' : v,
              state:
                ri === i && ci === j ? 'computing'
                : (ri === i - 1 && ci === j) || (ri === i && ci === j - 1) ? 'comparing'
                : (ri < i || (ri === i && ci < j)) ? 'computed'
                : 'default',
            }))
          ),
          description: `'${str1[i - 1]}' != '${str2[j - 1]}': dp[${i}][${j}] = max(dp[${i - 1}][${j}], dp[${i}][${j - 1}]) = max(${dp[i - 1][j]}, ${dp[i][j - 1]})`,
          algorithm: 'lcs',
          str1,
          str2,
        });

        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        frames.push(snapshot2D(i, j,
          `dp[${i}][${j}] = ${dp[i][j]}`,
          [[i - 1, j], [i, j - 1]]
        ));
      }
    }
  }

  // Backtrack to find LCS string
  let lcs = '';
  let ii = m, jj = n;
  while (ii > 0 && jj > 0) {
    if (str1[ii - 1] === str2[jj - 1]) {
      lcs = str1[ii - 1] + lcs;
      ii--;
      jj--;
    } else if (dp[ii - 1][jj] > dp[ii][jj - 1]) {
      ii--;
    } else {
      jj--;
    }
  }

  frames.push({
    table2D: dp.map((r, i) =>
      r.map((v, j) => ({
        value: v,
        state: i === m && j === n ? 'optimal' : 'computed',
      }))
    ),
    description: `Result: LCS = "${lcs}" (length ${dp[m][n]})`,
    algorithm: 'lcs',
    str1,
    str2,
  });

  return frames;
}

export const dpAlgorithmInfo: Record<string, { name: string; time: string; space: string; description: string; recurrence: string }> = {
  fibonacci: {
    name: 'Fibonacci (Bottom-Up)',
    time: 'O(n)',
    space: 'O(n)',
    description: 'Computes the nth Fibonacci number using bottom-up dynamic programming, filling a table from left to right.',
    recurrence: 'F(n) = F(n-1) + F(n-2), F(0) = 0, F(1) = 1',
  },
  coinChange: {
    name: 'Coin Change',
    time: 'O(n × amount)',
    space: 'O(amount)',
    description: 'Finds the minimum number of coins needed to make a given amount using available denominations.',
    recurrence: 'dp[i] = min(dp[i], dp[i - coin] + 1) for each coin',
  },
  knapsack: {
    name: '0/1 Knapsack',
    time: 'O(n × W)',
    space: 'O(n × W)',
    description: 'Maximizes the total value of items that can fit in a knapsack of limited capacity, where each item can be taken or left.',
    recurrence: 'dp[i][w] = max(dp[i-1][w], dp[i-1][w-wᵢ] + vᵢ)',
  },
  lcs: {
    name: 'Longest Common Subsequence',
    time: 'O(m × n)',
    space: 'O(m × n)',
    description: 'Finds the longest subsequence common to two strings by building a 2D table of matches.',
    recurrence: 'If s1[i]=s2[j]: dp[i][j] = dp[i-1][j-1]+1, else max(dp[i-1][j], dp[i][j-1])',
  },
};
