export type BarState = 'default' | 'comparing' | 'swapping' | 'sorted' | 'pivot';

export interface AnimationFrame {
  array: number[];
  states: BarState[];
  comparisons: number;
  swaps: number;
  description: string;
}

function createFrame(
  array: number[],
  states: BarState[],
  comparisons: number,
  swaps: number,
  description: string
): AnimationFrame {
  return {
    array: [...array],
    states: [...states],
    comparisons,
    swaps,
    description,
  };
}

export function bubbleSort(arr: number[]): AnimationFrame[] {
  const frames: AnimationFrame[] = [];
  const a = [...arr];
  const n = a.length;
  const states: BarState[] = new Array(n).fill('default');
  let comparisons = 0;
  let swaps = 0;

  frames.push(createFrame(a, states, comparisons, swaps, 'Starting Bubble Sort'));

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      states.fill('default');
      for (let k = n - i; k < n; k++) states[k] = 'sorted';
      states[j] = 'comparing';
      states[j + 1] = 'comparing';
      comparisons++;
      frames.push(createFrame(a, states, comparisons, swaps, `Comparing ${a[j]} and ${a[j + 1]}`));

      if (a[j] > a[j + 1]) {
        states[j] = 'swapping';
        states[j + 1] = 'swapping';
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swaps++;
        frames.push(createFrame(a, states, comparisons, swaps, `Swapping ${a[j + 1]} and ${a[j]}`));
      }
    }
    states[n - i - 1] = 'sorted';
  }

  states.fill('sorted');
  frames.push(createFrame(a, states, comparisons, swaps, 'Bubble Sort complete!'));
  return frames;
}

export function selectionSort(arr: number[]): AnimationFrame[] {
  const frames: AnimationFrame[] = [];
  const a = [...arr];
  const n = a.length;
  const states: BarState[] = new Array(n).fill('default');
  let comparisons = 0;
  let swaps = 0;

  frames.push(createFrame(a, states, comparisons, swaps, 'Starting Selection Sort'));

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    states.fill('default');
    for (let k = 0; k < i; k++) states[k] = 'sorted';
    states[i] = 'pivot';
    frames.push(createFrame(a, states, comparisons, swaps, `Finding minimum from index ${i}`));

    for (let j = i + 1; j < n; j++) {
      states.fill('default');
      for (let k = 0; k < i; k++) states[k] = 'sorted';
      states[minIdx] = 'pivot';
      states[j] = 'comparing';
      comparisons++;
      frames.push(createFrame(a, states, comparisons, swaps, `Comparing ${a[j]} with current min ${a[minIdx]}`));

      if (a[j] < a[minIdx]) {
        minIdx = j;
      }
    }

    if (minIdx !== i) {
      states.fill('default');
      for (let k = 0; k < i; k++) states[k] = 'sorted';
      states[i] = 'swapping';
      states[minIdx] = 'swapping';
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
      swaps++;
      frames.push(createFrame(a, states, comparisons, swaps, `Swapping ${a[minIdx]} to position ${i}`));
    }

    states[i] = 'sorted';
  }

  states.fill('sorted');
  frames.push(createFrame(a, states, comparisons, swaps, 'Selection Sort complete!'));
  return frames;
}

export function insertionSort(arr: number[]): AnimationFrame[] {
  const frames: AnimationFrame[] = [];
  const a = [...arr];
  const n = a.length;
  const states: BarState[] = new Array(n).fill('default');
  let comparisons = 0;
  let swaps = 0;

  frames.push(createFrame(a, states, comparisons, swaps, 'Starting Insertion Sort'));
  states[0] = 'sorted';
  frames.push(createFrame(a, states, comparisons, swaps, 'First element is already sorted'));

  for (let i = 1; i < n; i++) {
    const key = a[i];
    states.fill('default');
    for (let k = 0; k < i; k++) states[k] = 'sorted';
    states[i] = 'pivot';
    frames.push(createFrame(a, states, comparisons, swaps, `Inserting ${key} into sorted portion`));

    let j = i - 1;
    while (j >= 0 && a[j] > key) {
      comparisons++;
      states[j] = 'comparing';
      states[j + 1] = 'swapping';
      a[j + 1] = a[j];
      swaps++;
      frames.push(createFrame(a, states, comparisons, swaps, `Shifting ${a[j]} right`));
      states[j] = 'default';
      j--;
    }
    if (j >= 0) comparisons++;

    a[j + 1] = key;
    states.fill('default');
    for (let k = 0; k <= i; k++) states[k] = 'sorted';
    frames.push(createFrame(a, states, comparisons, swaps, `Placed ${key} at position ${j + 1}`));
  }

  states.fill('sorted');
  frames.push(createFrame(a, states, comparisons, swaps, 'Insertion Sort complete!'));
  return frames;
}

export function mergeSort(arr: number[]): AnimationFrame[] {
  const frames: AnimationFrame[] = [];
  const a = [...arr];
  const n = a.length;
  const states: BarState[] = new Array(n).fill('default');
  let comparisons = 0;
  let swaps = 0;

  frames.push(createFrame(a, states, comparisons, swaps, 'Starting Merge Sort'));

  function merge(left: number, mid: number, right: number) {
    const leftArr = a.slice(left, mid + 1);
    const rightArr = a.slice(mid + 1, right + 1);
    let i = 0, j = 0, k = left;

    while (i < leftArr.length && j < rightArr.length) {
      states.fill('default');
      for (let x = left; x <= right; x++) states[x] = 'comparing';
      comparisons++;

      if (leftArr[i] <= rightArr[j]) {
        a[k] = leftArr[i];
        i++;
      } else {
        a[k] = rightArr[j];
        j++;
        swaps++;
      }
      states[k] = 'swapping';
      frames.push(createFrame(a, states, comparisons, swaps, `Merging: placed ${a[k]} at position ${k}`));
      k++;
    }

    while (i < leftArr.length) {
      a[k] = leftArr[i];
      states[k] = 'pivot';
      frames.push(createFrame(a, states, comparisons, swaps, `Copying ${a[k]} from left half`));
      i++;
      k++;
    }

    while (j < rightArr.length) {
      a[k] = rightArr[j];
      states[k] = 'pivot';
      frames.push(createFrame(a, states, comparisons, swaps, `Copying ${a[k]} from right half`));
      j++;
      k++;
    }
  }

  function sort(left: number, right: number) {
    if (left < right) {
      const mid = Math.floor((left + right) / 2);
      sort(left, mid);
      sort(mid + 1, right);
      merge(left, mid, right);
    }
  }

  sort(0, n - 1);
  states.fill('sorted');
  frames.push(createFrame(a, states, comparisons, swaps, 'Merge Sort complete!'));
  return frames;
}

export function quickSort(arr: number[]): AnimationFrame[] {
  const frames: AnimationFrame[] = [];
  const a = [...arr];
  const n = a.length;
  const states: BarState[] = new Array(n).fill('default');
  let comparisons = 0;
  let swaps = 0;

  frames.push(createFrame(a, states, comparisons, swaps, 'Starting Quick Sort'));

  function partition(low: number, high: number): number {
    const pivot = a[high];
    states.fill('default');
    states[high] = 'pivot';
    frames.push(createFrame(a, states, comparisons, swaps, `Pivot: ${pivot}`));

    let i = low - 1;

    for (let j = low; j < high; j++) {
      states.fill('default');
      states[high] = 'pivot';
      states[j] = 'comparing';
      comparisons++;
      frames.push(createFrame(a, states, comparisons, swaps, `Comparing ${a[j]} with pivot ${pivot}`));

      if (a[j] < pivot) {
        i++;
        if (i !== j) {
          states[i] = 'swapping';
          states[j] = 'swapping';
          [a[i], a[j]] = [a[j], a[i]];
          swaps++;
          frames.push(createFrame(a, states, comparisons, swaps, `Swapping ${a[j]} and ${a[i]}`));
        }
      }
    }

    states.fill('default');
    states[i + 1] = 'swapping';
    states[high] = 'swapping';
    [a[i + 1], a[high]] = [a[high], a[i + 1]];
    swaps++;
    frames.push(createFrame(a, states, comparisons, swaps, `Placing pivot ${pivot} at position ${i + 1}`));

    return i + 1;
  }

  function sort(low: number, high: number) {
    if (low < high) {
      const pi = partition(low, high);
      sort(low, pi - 1);
      sort(pi + 1, high);
    }
  }

  sort(0, n - 1);
  states.fill('sorted');
  frames.push(createFrame(a, states, comparisons, swaps, 'Quick Sort complete!'));
  return frames;
}

export function heapSort(arr: number[]): AnimationFrame[] {
  const frames: AnimationFrame[] = [];
  const a = [...arr];
  const n = a.length;
  const states: BarState[] = new Array(n).fill('default');
  let comparisons = 0;
  let swaps = 0;

  frames.push(createFrame(a, states, comparisons, swaps, 'Starting Heap Sort'));

  function heapify(size: number, i: number) {
    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    if (left < size) {
      comparisons++;
      states.fill('default');
      for (let k = size; k < n; k++) states[k] = 'sorted';
      states[largest] = 'comparing';
      states[left] = 'comparing';
      frames.push(createFrame(a, states, comparisons, swaps, `Comparing ${a[left]} with ${a[largest]}`));
      if (a[left] > a[largest]) largest = left;
    }

    if (right < size) {
      comparisons++;
      states.fill('default');
      for (let k = size; k < n; k++) states[k] = 'sorted';
      states[largest] = 'comparing';
      states[right] = 'comparing';
      frames.push(createFrame(a, states, comparisons, swaps, `Comparing ${a[right]} with ${a[largest]}`));
      if (a[right] > a[largest]) largest = right;
    }

    if (largest !== i) {
      states[i] = 'swapping';
      states[largest] = 'swapping';
      [a[i], a[largest]] = [a[largest], a[i]];
      swaps++;
      frames.push(createFrame(a, states, comparisons, swaps, `Swapping ${a[largest]} and ${a[i]}`));
      heapify(size, largest);
    }
  }

  // Build max heap
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    heapify(n, i);
  }

  // Extract elements
  for (let i = n - 1; i > 0; i--) {
    states.fill('default');
    for (let k = i + 1; k < n; k++) states[k] = 'sorted';
    states[0] = 'swapping';
    states[i] = 'swapping';
    [a[0], a[i]] = [a[i], a[0]];
    swaps++;
    frames.push(createFrame(a, states, comparisons, swaps, `Moving max ${a[i]} to end`));
    states[i] = 'sorted';
    heapify(i, 0);
  }

  states.fill('sorted');
  frames.push(createFrame(a, states, comparisons, swaps, 'Heap Sort complete!'));
  return frames;
}

export const algorithmInfo: Record<string, { name: string; time: string; space: string; description: string }> = {
  bubble: {
    name: 'Bubble Sort',
    time: 'O(n²)',
    space: 'O(1)',
    description: 'Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.',
  },
  selection: {
    name: 'Selection Sort',
    time: 'O(n²)',
    space: 'O(1)',
    description: 'Finds the minimum element from the unsorted part and puts it at the beginning of the unsorted part.',
  },
  insertion: {
    name: 'Insertion Sort',
    time: 'O(n²)',
    space: 'O(1)',
    description: 'Builds the sorted array one item at a time by inserting each element into its correct position.',
  },
  merge: {
    name: 'Merge Sort',
    time: 'O(n log n)',
    space: 'O(n)',
    description: 'Divides the array in half, recursively sorts each half, then merges the sorted halves back together.',
  },
  quick: {
    name: 'Quick Sort',
    time: 'O(n log n)',
    space: 'O(log n)',
    description: 'Picks a pivot element and partitions the array around the pivot, then recursively sorts the partitions.',
  },
  heap: {
    name: 'Heap Sort',
    time: 'O(n log n)',
    space: 'O(1)',
    description: 'Builds a max-heap from the array, then repeatedly extracts the maximum to build the sorted array.',
  },
};
