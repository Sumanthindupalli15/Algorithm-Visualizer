export type CellState = 'default' | 'comparing' | 'found' | 'eliminated' | 'current';

export interface SearchAnimationFrame {
  array: number[];
  states: CellState[];
  target: number;
  comparisons: number;
  description: string;
  low?: number;
  high?: number;
  mid?: number;
  foundIndex: number;
}

function createFrame(
  array: number[],
  states: CellState[],
  target: number,
  comparisons: number,
  description: string,
  foundIndex: number,
  low?: number,
  high?: number,
  mid?: number
): SearchAnimationFrame {
  return {
    array: [...array],
    states: [...states],
    target,
    comparisons,
    description,
    foundIndex,
    low,
    high,
    mid,
  };
}

export function linearSearch(arr: number[], target: number): SearchAnimationFrame[] {
  const frames: SearchAnimationFrame[] = [];
  const a = [...arr];
  const n = a.length;
  const states: CellState[] = new Array(n).fill('default');
  let comparisons = 0;

  frames.push(createFrame(a, states, target, comparisons, `Starting Linear Search for ${target}`, -1));

  for (let i = 0; i < n; i++) {
    states.fill('default');
    for (let k = 0; k < i; k++) states[k] = 'eliminated';
    states[i] = 'comparing';
    comparisons++;
    frames.push(createFrame(a, states, target, comparisons, `Comparing index ${i}: ${a[i]} with target ${target}`, -1));

    if (a[i] === target) {
      states[i] = 'found';
      frames.push(createFrame(a, states, target, comparisons, `Found ${target} at index ${i}!`, i));
      return frames;
    }

    states[i] = 'eliminated';
  }

  states.fill('eliminated');
  frames.push(createFrame(a, states, target, comparisons, `${target} not found in the array`, -1));
  return frames;
}

export function binarySearch(arr: number[], target: number): SearchAnimationFrame[] {
  const frames: SearchAnimationFrame[] = [];
  const a = [...arr];
  const n = a.length;
  const states: CellState[] = new Array(n).fill('default');
  let comparisons = 0;
  let low = 0;
  let high = n - 1;

  frames.push(createFrame(a, states, target, comparisons, `Starting Binary Search for ${target}`, -1, low, high));

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);

    // Show current search range
    states.fill('eliminated');
    for (let i = low; i <= high; i++) states[i] = 'default';
    states[mid] = 'comparing';
    comparisons++;
    frames.push(
      createFrame(a, states, target, comparisons, `Checking mid index ${mid}: ${a[mid]} vs target ${target}`, -1, low, high, mid)
    );

    if (a[mid] === target) {
      states[mid] = 'found';
      frames.push(
        createFrame(a, states, target, comparisons, `Found ${target} at index ${mid}!`, mid, low, high, mid)
      );
      return frames;
    } else if (a[mid] < target) {
      // Eliminate left half
      for (let i = low; i <= mid; i++) states[i] = 'eliminated';
      frames.push(
        createFrame(a, states, target, comparisons, `${a[mid]} < ${target}, searching right half`, -1, mid + 1, high, mid)
      );
      low = mid + 1;
    } else {
      // Eliminate right half
      for (let i = mid; i <= high; i++) states[i] = 'eliminated';
      frames.push(
        createFrame(a, states, target, comparisons, `${a[mid]} > ${target}, searching left half`, -1, low, mid - 1, mid)
      );
      high = mid - 1;
    }
  }

  states.fill('eliminated');
  frames.push(createFrame(a, states, target, comparisons, `${target} not found in the array`, -1));
  return frames;
}

export function generateSortedArray(size: number): number[] {
  const set = new Set<number>();
  while (set.size < size) {
    set.add(Math.floor(Math.random() * size * 4) + 1);
  }
  return Array.from(set).sort((a, b) => a - b);
}

export const searchAlgorithmInfo: Record<string, { name: string; time: string; space: string; description: string }> = {
  linear: {
    name: 'Linear Search',
    time: 'O(n)',
    space: 'O(1)',
    description: 'Sequentially checks each element of the list until a match is found or the whole list has been searched.',
  },
  binary: {
    name: 'Binary Search',
    time: 'O(log n)',
    space: 'O(1)',
    description: 'Efficiently searches a sorted array by repeatedly dividing the search interval in half.',
  },
};
