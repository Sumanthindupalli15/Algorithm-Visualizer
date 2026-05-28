export type HeapNodeState = 'default' | 'comparing' | 'swapping' | 'inserting' | 'removing' | 'settled';

export interface HeapAnimationFrame {
  array: number[];
  states: HeapNodeState[];
  description: string;
  heapSize: number;
  operation: string;
}

function createFrame(
  array: number[],
  states: HeapNodeState[],
  heapSize: number,
  operation: string,
  description: string
): HeapAnimationFrame {
  return {
    array: [...array],
    states: [...states],
    heapSize,
    operation,
    description,
  };
}

function parentIndex(i: number): number {
  return Math.floor((i - 1) / 2);
}

function leftChild(i: number): number {
  return 2 * i + 1;
}

function rightChild(i: number): number {
  return 2 * i + 2;
}

function shouldSwap(a: number, b: number, isMinHeap: boolean): boolean {
  return isMinHeap ? a < b : a > b;
}

export function heapify(
  arr: number[],
  index: number,
  size: number,
  isMinHeap: boolean
): HeapAnimationFrame[] {
  const frames: HeapAnimationFrame[] = [];
  const a = [...arr];
  const states: HeapNodeState[] = new Array(a.length).fill('default');
  const label = isMinHeap ? 'Min' : 'Max';

  let i = index;
  while (true) {
    let target = i;
    const left = leftChild(i);
    const right = rightChild(i);

    states.fill('default');
    states[i] = 'comparing';
    if (left < size) states[left] = 'comparing';
    if (right < size) states[right] = 'comparing';
    frames.push(createFrame(a, states, size, 'heapify', `${label}-heapify: comparing node ${a[i]} with children`));

    if (left < size && shouldSwap(a[left], a[target], isMinHeap)) {
      target = left;
    }
    if (right < size && shouldSwap(a[right], a[target], isMinHeap)) {
      target = right;
    }

    if (target !== i) {
      states.fill('default');
      states[i] = 'swapping';
      states[target] = 'swapping';
      frames.push(createFrame(a, states, size, 'heapify', `Swapping ${a[i]} and ${a[target]}`));
      [a[i], a[target]] = [a[target], a[i]];
      frames.push(createFrame(a, states, size, 'heapify', `Swapped — continue heapifying at index ${target}`));
      i = target;
    } else {
      states.fill('default');
      states[i] = 'settled';
      frames.push(createFrame(a, states, size, 'heapify', `Node ${a[i]} is in correct position`));
      break;
    }
  }

  return frames;
}

export function heapInsert(
  arr: number[],
  value: number,
  isMinHeap: boolean
): HeapAnimationFrame[] {
  const frames: HeapAnimationFrame[] = [];
  const a = [...arr];
  const states: HeapNodeState[] = new Array(a.length + 1).fill('default');
  const label = isMinHeap ? 'min' : 'max';

  a.push(value);
  const size = a.length;
  states[size - 1] = 'inserting';
  frames.push(createFrame(a, states, size, 'insert', `Inserting ${value} at end of ${label}-heap`));

  // Bubble up
  let i = size - 1;
  while (i > 0) {
    const parent = parentIndex(i);
    states.fill('default');
    states[i] = 'comparing';
    states[parent] = 'comparing';
    frames.push(createFrame(a, states, size, 'insert', `Comparing ${a[i]} with parent ${a[parent]}`));

    if (shouldSwap(a[i], a[parent], isMinHeap)) {
      states[i] = 'swapping';
      states[parent] = 'swapping';
      frames.push(createFrame(a, states, size, 'insert', `Swapping ${a[i]} and ${a[parent]}`));
      [a[i], a[parent]] = [a[parent], a[i]];
      frames.push(createFrame(a, states, size, 'insert', `Swapped — moving up to index ${parent}`));
      i = parent;
    } else {
      states.fill('default');
      states[i] = 'settled';
      frames.push(createFrame(a, states, size, 'insert', `${a[i]} satisfies heap property — done`));
      break;
    }
  }

  if (i === 0) {
    states.fill('default');
    states[0] = 'settled';
    frames.push(createFrame(a, states, size, 'insert', `${a[0]} is now at the root`));
  }

  states.fill('default');
  frames.push(createFrame(a, states, size, 'insert', `Insertion of ${value} complete`));
  return frames;
}

export function heapExtract(
  arr: number[],
  isMinHeap: boolean
): HeapAnimationFrame[] {
  const frames: HeapAnimationFrame[] = [];
  const a = [...arr];
  const states: HeapNodeState[] = new Array(a.length).fill('default');
  const label = isMinHeap ? 'min' : 'max';

  if (a.length === 0) {
    frames.push(createFrame(a, states, 0, 'extract', 'Heap is empty — nothing to extract'));
    return frames;
  }

  const root = a[0];
  states[0] = 'removing';
  frames.push(createFrame(a, states, a.length, 'extract', `Extracting root ${root} from ${label}-heap`));

  // Move last element to root
  const last = a.length - 1;
  states.fill('default');
  states[0] = 'swapping';
  states[last] = 'swapping';
  frames.push(createFrame(a, states, a.length, 'extract', `Swapping root ${a[0]} with last element ${a[last]}`));
  [a[0], a[last]] = [a[last], a[0]];

  const newSize = a.length - 1;
  a.pop();
  states.length = a.length;
  states.fill('default');
  frames.push(createFrame(a, states, newSize, 'extract', `Removed ${root} — heapifying from root`));

  // Heapify down from root
  if (a.length > 0) {
    const heapifyFrames = heapify(a, 0, newSize, isMinHeap);
    for (const f of heapifyFrames) {
      f.operation = 'extract';
      frames.push(f);
    }
  }

  frames.push(createFrame(a, new Array(a.length).fill('default'), a.length, 'extract', `Extraction of ${root} complete`));
  return frames;
}

export function buildHeap(
  arr: number[],
  isMinHeap: boolean
): HeapAnimationFrame[] {
  const frames: HeapAnimationFrame[] = [];
  const a = [...arr];
  const n = a.length;
  const states: HeapNodeState[] = new Array(n).fill('default');
  const label = isMinHeap ? 'min' : 'max';

  frames.push(createFrame(a, states, n, 'build', `Building ${label}-heap from array [${a.join(', ')}]`));

  // Bottom-up heapify starting from last non-leaf
  const startIdx = Math.floor(n / 2) - 1;
  for (let i = startIdx; i >= 0; i--) {
    states.fill('default');
    states[i] = 'comparing';
    frames.push(createFrame(a, states, n, 'build', `Heapifying subtree rooted at index ${i} (value ${a[i]})`));

    // Inline heapify to keep the array consistent across iterations
    let idx = i;
    while (true) {
      let target = idx;
      const left = leftChild(idx);
      const right = rightChild(idx);

      if (left < n && shouldSwap(a[left], a[target], isMinHeap)) {
        target = left;
      }
      if (right < n && shouldSwap(a[right], a[target], isMinHeap)) {
        target = right;
      }

      if (target !== idx) {
        states.fill('default');
        states[idx] = 'swapping';
        states[target] = 'swapping';
        frames.push(createFrame(a, states, n, 'build', `Swapping ${a[idx]} and ${a[target]}`));
        [a[idx], a[target]] = [a[target], a[idx]];
        frames.push(createFrame(a, states, n, 'build', `Swapped — continue at index ${target}`));
        idx = target;
      } else {
        states.fill('default');
        states[idx] = 'settled';
        frames.push(createFrame(a, states, n, 'build', `Subtree at index ${i} satisfies heap property`));
        break;
      }
    }
  }

  states.fill('default');
  frames.push(createFrame(a, states, n, 'build', `${label}-heap built successfully`));
  return frames;
}

export function generateHeapArray(size: number): number[] {
  const set = new Set<number>();
  while (set.size < size) {
    set.add(Math.floor(Math.random() * 99) + 1);
  }
  return Array.from(set);
}

export const heapOperationInfo: Record<string, { name: string; time: string; description: string }> = {
  insert: {
    name: 'Heap Insert',
    time: 'O(log n)',
    description: 'Inserts a new value at the end of the heap array and bubbles it up by repeatedly swapping with its parent until the heap property is restored.',
  },
  extract: {
    name: 'Heap Extract',
    time: 'O(log n)',
    description: 'Removes the root element (min or max), replaces it with the last element, and sifts it down to restore the heap property.',
  },
  build: {
    name: 'Build Heap',
    time: 'O(n)',
    description: 'Builds a heap from an unsorted array using bottom-up heapify. Starts from the last non-leaf node and heapifies each subtree.',
  },
};
