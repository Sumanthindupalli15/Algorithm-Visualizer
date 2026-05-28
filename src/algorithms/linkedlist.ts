export type LLNodeState = 'default' | 'current' | 'found' | 'inserting' | 'deleting' | 'traversed';

export interface LLNode {
  value: number;
  state: LLNodeState;
}

export interface LLAnimationFrame {
  nodes: LLNode[];
  description: string;
  highlightIndex: number;
  operation: string;
}

function createFrame(
  nodes: LLNode[],
  description: string,
  highlightIndex: number,
  operation: string
): LLAnimationFrame {
  return {
    nodes: nodes.map((n) => ({ ...n })),
    description,
    highlightIndex,
    operation,
  };
}

function toNodes(list: number[], defaultState: LLNodeState = 'default'): LLNode[] {
  return list.map((value) => ({ value, state: defaultState }));
}

export function insertAtHead(list: number[], value: number): LLAnimationFrame[] {
  const frames: LLAnimationFrame[] = [];
  const nodes = toNodes(list);

  frames.push(createFrame(nodes, `Starting Insert at Head: value ${value}`, -1, 'insertAtHead'));

  // Show the new node being prepared
  const newNode: LLNode = { value, state: 'inserting' };
  const withNew = [newNode, ...nodes];
  frames.push(createFrame(withNew, `Inserting ${value} at head`, 0, 'insertAtHead'));

  // Mark old head as current
  if (withNew.length > 1) {
    withNew[1] = { ...withNew[1], state: 'current' };
    frames.push(createFrame(withNew, `Linking new head ${value} → ${withNew[1].value}`, 1, 'insertAtHead'));
  }

  // Final state
  const final = withNew.map((n) => ({ ...n, state: 'default' as LLNodeState }));
  final[0].state = 'found';
  frames.push(createFrame(final, `Inserted ${value} at head successfully!`, 0, 'insertAtHead'));

  return frames;
}

export function insertAtTail(list: number[], value: number): LLAnimationFrame[] {
  const frames: LLAnimationFrame[] = [];
  const nodes = toNodes(list);

  frames.push(createFrame(nodes, `Starting Insert at Tail: value ${value}`, -1, 'insertAtTail'));

  // Traverse to the end
  for (let i = 0; i < nodes.length; i++) {
    const current = nodes.map((n, idx) => ({
      ...n,
      state: (idx < i ? 'traversed' : idx === i ? 'current' : 'default') as LLNodeState,
    }));
    frames.push(createFrame(current, `Traversing node ${i}: value ${nodes[i].value}`, i, 'insertAtTail'));
  }

  // Append new node
  const newNode: LLNode = { value, state: 'inserting' };
  const traversed = nodes.map((n) => ({ ...n, state: 'traversed' as LLNodeState }));
  const withNew = [...traversed, newNode];
  frames.push(createFrame(withNew, `Appending ${value} at tail`, nodes.length, 'insertAtTail'));

  // Final state
  const final = withNew.map((n) => ({ ...n, state: 'default' as LLNodeState }));
  final[final.length - 1].state = 'found';
  frames.push(createFrame(final, `Inserted ${value} at tail successfully!`, final.length - 1, 'insertAtTail'));

  return frames;
}

export function deleteAtHead(list: number[]): LLAnimationFrame[] {
  const frames: LLAnimationFrame[] = [];
  const nodes = toNodes(list);

  frames.push(createFrame(nodes, 'Starting Delete at Head', -1, 'deleteAtHead'));

  if (nodes.length === 0) {
    frames.push(createFrame(nodes, 'List is empty, nothing to delete', -1, 'deleteAtHead'));
    return frames;
  }

  // Highlight head
  nodes[0].state = 'deleting';
  frames.push(createFrame(nodes, `Marking head node ${nodes[0].value} for deletion`, 0, 'deleteAtHead'));

  // Show new head
  if (nodes.length > 1) {
    nodes[1].state = 'current';
    frames.push(createFrame(nodes, `New head will be ${nodes[1].value}`, 1, 'deleteAtHead'));
  }

  // Remove head
  const remaining = toNodes(list.slice(1));
  if (remaining.length > 0) {
    remaining[0].state = 'found';
  }
  frames.push(createFrame(remaining, `Deleted head node successfully!`, remaining.length > 0 ? 0 : -1, 'deleteAtHead'));

  return frames;
}

export function deleteAtTail(list: number[]): LLAnimationFrame[] {
  const frames: LLAnimationFrame[] = [];
  const nodes = toNodes(list);

  frames.push(createFrame(nodes, 'Starting Delete at Tail', -1, 'deleteAtTail'));

  if (nodes.length === 0) {
    frames.push(createFrame(nodes, 'List is empty, nothing to delete', -1, 'deleteAtTail'));
    return frames;
  }

  // Traverse to the end
  for (let i = 0; i < nodes.length; i++) {
    const current = nodes.map((n, idx) => ({
      ...n,
      state: (idx < i ? 'traversed' : idx === i ? 'current' : 'default') as LLNodeState,
    }));
    frames.push(createFrame(current, `Traversing node ${i}: value ${nodes[i].value}`, i, 'deleteAtTail'));
  }

  // Mark tail for deletion
  const marked = nodes.map((n, idx) => ({
    ...n,
    state: (idx === nodes.length - 1 ? 'deleting' : 'traversed') as LLNodeState,
  }));
  frames.push(createFrame(marked, `Marking tail node ${nodes[nodes.length - 1].value} for deletion`, nodes.length - 1, 'deleteAtTail'));

  // Remove tail
  const remaining = toNodes(list.slice(0, -1));
  if (remaining.length > 0) {
    remaining[remaining.length - 1].state = 'found';
  }
  frames.push(createFrame(remaining, 'Deleted tail node successfully!', remaining.length > 0 ? remaining.length - 1 : -1, 'deleteAtTail'));

  return frames;
}

export function searchNode(list: number[], target: number): LLAnimationFrame[] {
  const frames: LLAnimationFrame[] = [];
  const nodes = toNodes(list);

  frames.push(createFrame(nodes, `Starting Search for value ${target}`, -1, 'searchNode'));

  for (let i = 0; i < nodes.length; i++) {
    const current = nodes.map((n, idx) => ({
      ...n,
      state: (idx < i ? 'traversed' : idx === i ? 'current' : 'default') as LLNodeState,
    }));
    frames.push(createFrame(current, `Checking node ${i}: value ${nodes[i].value}`, i, 'searchNode'));

    if (nodes[i].value === target) {
      const found = current.map((n, idx) => ({
        ...n,
        state: (idx === i ? 'found' : n.state) as LLNodeState,
      }));
      frames.push(createFrame(found, `Found ${target} at position ${i}!`, i, 'searchNode'));
      return frames;
    }
  }

  const notFound = nodes.map((n) => ({ ...n, state: 'traversed' as LLNodeState }));
  frames.push(createFrame(notFound, `Value ${target} not found in the list`, -1, 'searchNode'));

  return frames;
}

export function reverseList(list: number[]): LLAnimationFrame[] {
  const frames: LLAnimationFrame[] = [];
  const nodes = toNodes(list);

  frames.push(createFrame(nodes, 'Starting Reverse List', -1, 'reverseList'));

  if (nodes.length <= 1) {
    frames.push(createFrame(nodes, 'List has 0 or 1 element, already reversed', -1, 'reverseList'));
    return frames;
  }

  const reversed: LLNode[] = [];

  for (let i = 0; i < list.length; i++) {
    // Show current node being moved
    const snapshot = nodes.map((n, idx) => ({
      ...n,
      state: (idx < i ? 'traversed' : idx === i ? 'current' : 'default') as LLNodeState,
    }));
    frames.push(createFrame(snapshot, `Moving node ${i}: value ${list[i]} to front`, i, 'reverseList'));

    // Insert at front of reversed
    reversed.unshift({ value: list[i], state: 'inserting' });

    // Show partial reversed state
    const partialReversed = reversed.map((n, idx) => ({
      ...n,
      state: (idx === 0 ? 'inserting' : 'found') as LLNodeState,
    }));
    const remaining = list.slice(i + 1).map((v) => ({ value: v, state: 'default' as LLNodeState }));
    frames.push(createFrame(
      [...partialReversed, ...remaining],
      `Reversed so far: [${reversed.map((n) => n.value).join(' → ')}]`,
      0,
      'reverseList',
    ));
  }

  const final = reversed.map((n) => ({ ...n, state: 'found' as LLNodeState }));
  frames.push(createFrame(final, 'List reversed successfully!', -1, 'reverseList'));

  return frames;
}

export type LLOperationKey = 'insertAtHead' | 'insertAtTail' | 'deleteAtHead' | 'deleteAtTail' | 'searchNode' | 'reverseList';

export const llOperationInfo: Record<LLOperationKey, { name: string; time: string; description: string }> = {
  insertAtHead: {
    name: 'Insert at Head',
    time: 'O(1)',
    description: 'Inserts a new node at the beginning of the linked list by updating the head pointer.',
  },
  insertAtTail: {
    name: 'Insert at Tail',
    time: 'O(n)',
    description: 'Traverses the entire list to find the last node, then appends the new node.',
  },
  deleteAtHead: {
    name: 'Delete at Head',
    time: 'O(1)',
    description: 'Removes the first node by updating the head pointer to the next node.',
  },
  deleteAtTail: {
    name: 'Delete at Tail',
    time: 'O(n)',
    description: 'Traverses the list to find the second-to-last node, then removes the last node.',
  },
  searchNode: {
    name: 'Search Node',
    time: 'O(n)',
    description: 'Traverses the list from head to tail, comparing each node value with the target.',
  },
  reverseList: {
    name: 'Reverse List',
    time: 'O(n)',
    description: 'Reverses the linked list by iterating through and re-linking each node.',
  },
};

export function generateLinkedList(size: number): number[] {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 99) + 1);
}
