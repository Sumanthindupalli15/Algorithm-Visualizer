export type SQItemState = 'default' | 'active' | 'adding' | 'removing' | 'peeking';

export interface SQItem {
  value: number;
  state: SQItemState;
}

export interface SQAnimationFrame {
  items: SQItem[];
  description: string;
  operation: string;
  dataStructure: 'stack' | 'queue';
}

function createFrame(
  items: SQItem[],
  description: string,
  operation: string,
  dataStructure: 'stack' | 'queue'
): SQAnimationFrame {
  return {
    items: items.map((item) => ({ ...item })),
    description,
    operation,
    dataStructure,
  };
}

function toItems(values: number[], defaultState: SQItemState = 'default'): SQItem[] {
  return values.map((value) => ({ value, state: defaultState }));
}

// ─── Stack Operations ───────────────────────────────────────────────

export function stackPush(items: number[], value: number): SQAnimationFrame[] {
  const frames: SQAnimationFrame[] = [];
  const current = toItems(items);

  frames.push(createFrame(current, `Starting Push: value ${value}`, 'stackPush', 'stack'));

  // Show new element being added at the top (end of array = top of stack)
  const newItem: SQItem = { value, state: 'adding' };
  const withNew = [...current, newItem];
  frames.push(createFrame(withNew, `Pushing ${value} onto the stack`, 'stackPush', 'stack'));

  // Final state
  const final = withNew.map((item) => ({ ...item, state: 'default' as SQItemState }));
  final[final.length - 1].state = 'active';
  frames.push(createFrame(final, `Pushed ${value} successfully! It is now the top element.`, 'stackPush', 'stack'));

  return frames;
}

export function stackPop(items: number[]): SQAnimationFrame[] {
  const frames: SQAnimationFrame[] = [];
  const current = toItems(items);

  frames.push(createFrame(current, 'Starting Pop from stack', 'stackPop', 'stack'));

  if (current.length === 0) {
    frames.push(createFrame(current, 'Stack is empty, nothing to pop!', 'stackPop', 'stack'));
    return frames;
  }

  // Highlight top element
  current[current.length - 1].state = 'active';
  frames.push(createFrame(current, `Top element is ${current[current.length - 1].value}`, 'stackPop', 'stack'));

  // Mark for removal
  current[current.length - 1].state = 'removing';
  frames.push(createFrame(current, `Removing ${current[current.length - 1].value} from the top`, 'stackPop', 'stack'));

  // Remove element
  const remaining = toItems(items.slice(0, -1));
  if (remaining.length > 0) {
    remaining[remaining.length - 1].state = 'active';
  }
  frames.push(createFrame(remaining, 'Popped successfully!', 'stackPop', 'stack'));

  return frames;
}

export function stackPeek(items: number[]): SQAnimationFrame[] {
  const frames: SQAnimationFrame[] = [];
  const current = toItems(items);

  frames.push(createFrame(current, 'Starting Peek at stack', 'stackPeek', 'stack'));

  if (current.length === 0) {
    frames.push(createFrame(current, 'Stack is empty, nothing to peek!', 'stackPeek', 'stack'));
    return frames;
  }

  // Highlight top element
  current[current.length - 1].state = 'peeking';
  frames.push(createFrame(current, `Peeking at top element: ${current[current.length - 1].value}`, 'stackPeek', 'stack'));

  // Show result
  frames.push(createFrame(current, `Top element is ${current[current.length - 1].value} (stack unchanged)`, 'stackPeek', 'stack'));

  return frames;
}

// ─── Queue Operations ───────────────────────────────────────────────

export function queueEnqueue(items: number[], value: number): SQAnimationFrame[] {
  const frames: SQAnimationFrame[] = [];
  const current = toItems(items);

  frames.push(createFrame(current, `Starting Enqueue: value ${value}`, 'queueEnqueue', 'queue'));

  // Show new element being added at the rear (end of array)
  const newItem: SQItem = { value, state: 'adding' };
  const withNew = [...current, newItem];
  frames.push(createFrame(withNew, `Adding ${value} to the rear of the queue`, 'queueEnqueue', 'queue'));

  // Final state
  const final = withNew.map((item) => ({ ...item, state: 'default' as SQItemState }));
  final[final.length - 1].state = 'active';
  frames.push(createFrame(final, `Enqueued ${value} successfully! It is now at the rear.`, 'queueEnqueue', 'queue'));

  return frames;
}

export function queueDequeue(items: number[]): SQAnimationFrame[] {
  const frames: SQAnimationFrame[] = [];
  const current = toItems(items);

  frames.push(createFrame(current, 'Starting Dequeue from queue', 'queueDequeue', 'queue'));

  if (current.length === 0) {
    frames.push(createFrame(current, 'Queue is empty, nothing to dequeue!', 'queueDequeue', 'queue'));
    return frames;
  }

  // Highlight front element
  current[0].state = 'active';
  frames.push(createFrame(current, `Front element is ${current[0].value}`, 'queueDequeue', 'queue'));

  // Mark for removal
  current[0].state = 'removing';
  frames.push(createFrame(current, `Removing ${current[0].value} from the front`, 'queueDequeue', 'queue'));

  // Remove element
  const remaining = toItems(items.slice(1));
  if (remaining.length > 0) {
    remaining[0].state = 'active';
  }
  frames.push(createFrame(remaining, 'Dequeued successfully!', 'queueDequeue', 'queue'));

  return frames;
}

export function queuePeek(items: number[]): SQAnimationFrame[] {
  const frames: SQAnimationFrame[] = [];
  const current = toItems(items);

  frames.push(createFrame(current, 'Starting Peek at queue', 'queuePeek', 'queue'));

  if (current.length === 0) {
    frames.push(createFrame(current, 'Queue is empty, nothing to peek!', 'queuePeek', 'queue'));
    return frames;
  }

  // Highlight front element
  current[0].state = 'peeking';
  frames.push(createFrame(current, `Peeking at front element: ${current[0].value}`, 'queuePeek', 'queue'));

  // Show result
  frames.push(createFrame(current, `Front element is ${current[0].value} (queue unchanged)`, 'queuePeek', 'queue'));

  return frames;
}

// ─── Operation Info & Helpers ───────────────────────────────────────

export type SQOperationKey = 'stackPush' | 'stackPop' | 'stackPeek' | 'queueEnqueue' | 'queueDequeue' | 'queuePeek';

export const sqOperationInfo: Record<SQOperationKey, { name: string; time: string; description: string }> = {
  stackPush: {
    name: 'Stack Push',
    time: 'O(1)',
    description: 'Adds an element to the top of the stack.',
  },
  stackPop: {
    name: 'Stack Pop',
    time: 'O(1)',
    description: 'Removes and returns the element from the top of the stack (LIFO).',
  },
  stackPeek: {
    name: 'Stack Peek',
    time: 'O(1)',
    description: 'Returns the top element of the stack without removing it.',
  },
  queueEnqueue: {
    name: 'Queue Enqueue',
    time: 'O(1)',
    description: 'Adds an element to the rear of the queue.',
  },
  queueDequeue: {
    name: 'Queue Dequeue',
    time: 'O(1)',
    description: 'Removes and returns the element from the front of the queue (FIFO).',
  },
  queuePeek: {
    name: 'Queue Peek',
    time: 'O(1)',
    description: 'Returns the front element of the queue without removing it.',
  },
};

export function generateItems(size: number): number[] {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 99) + 1);
}
