export type TreeNodeState = 'default' | 'current' | 'found' | 'inserting' | 'deleting' | 'visited' | 'comparing';

export interface TreeNode {
  value: number;
  left: TreeNode | null;
  right: TreeNode | null;
  x?: number;
  y?: number;
  state?: TreeNodeState;
}

export interface TreeAnimationFrame {
  root: TreeNode | null;
  description: string;
  highlightedValues: number[];
  traversalOrder: number[];
}

export function cloneTree(node: TreeNode | null): TreeNode | null {
  if (!node) return null;
  return {
    value: node.value,
    left: cloneTree(node.left),
    right: cloneTree(node.right),
    x: node.x,
    y: node.y,
    state: node.state,
  };
}

function setNodeState(root: TreeNode | null, value: number, state: TreeNodeState): void {
  if (!root) return;
  if (root.value === value) {
    root.state = state;
    return;
  }
  setNodeState(root.left, value, state);
  setNodeState(root.right, value, state);
}

function clearStates(root: TreeNode | null): void {
  if (!root) return;
  root.state = 'default';
  clearStates(root.left);
  clearStates(root.right);
}

function makeFrame(root: TreeNode | null, description: string, highlightedValues: number[], traversalOrder: number[]): TreeAnimationFrame {
  return {
    root: cloneTree(root),
    description,
    highlightedValues: [...highlightedValues],
    traversalOrder: [...traversalOrder],
  };
}

function insertNode(root: TreeNode | null, value: number): TreeNode {
  if (!root) return { value, left: null, right: null, state: 'default' };
  if (value < root.value) {
    root.left = insertNode(root.left, value);
  } else if (value > root.value) {
    root.right = insertNode(root.right, value);
  }
  return root;
}

export function buildBST(values: number[]): TreeNode | null {
  let root: TreeNode | null = null;
  for (const v of values) {
    root = insertNode(root, v);
  }
  return root;
}

export function generateBSTValues(count: number): number[] {
  const set = new Set<number>();
  while (set.size < count) {
    set.add(Math.floor(Math.random() * 99) + 1);
  }
  return Array.from(set);
}

export function assignPositions(root: TreeNode | null, width: number, height: number): void {
  if (!root) return;

  const nodes: TreeNode[] = [];
  function inorder(node: TreeNode | null): void {
    if (!node) return;
    inorder(node.left);
    nodes.push(node);
    inorder(node.right);
  }
  inorder(root);

  const padding = 40;
  const usableWidth = width - 2 * padding;
  const spacing = nodes.length > 1 ? usableWidth / (nodes.length - 1) : 0;

  nodes.forEach((node, i) => {
    node.x = nodes.length > 1 ? padding + i * spacing : width / 2;
  });

  function assignY(node: TreeNode | null, depth: number): void {
    if (!node) return;
    const maxDepth = 6;
    const yPadding = 50;
    const usableHeight = height - 2 * yPadding;
    node.y = yPadding + (depth / maxDepth) * usableHeight;
    assignY(node.left, depth + 1);
    assignY(node.right, depth + 1);
  }
  assignY(root, 0);
}

// --- BST Operations ---

export function bstInsert(root: TreeNode | null, value: number): TreeAnimationFrame[] {
  const frames: TreeAnimationFrame[] = [];
  const traversalOrder: number[] = [];

  if (!root) {
    const newRoot: TreeNode = { value, left: null, right: null, state: 'inserting' };
    frames.push(makeFrame(newRoot, `Tree is empty. Inserting ${value} as root.`, [value], traversalOrder));
    newRoot.state = 'default';
    frames.push(makeFrame(newRoot, `Inserted ${value} as root.`, [], traversalOrder));
    return frames;
  }

  clearStates(root);
  frames.push(makeFrame(root, `Inserting ${value} into BST`, [], traversalOrder));

  let current: TreeNode | null = root;
  while (current) {
    setNodeState(root, current.value, 'comparing');
    frames.push(makeFrame(root, `Comparing ${value} with ${current.value}`, [current.value], traversalOrder));

    if (value < current.value) {
      setNodeState(root, current.value, 'visited');
      if (!current.left) {
        current.left = { value, left: null, right: null, state: 'inserting' };
        frames.push(makeFrame(root, `${value} < ${current.value}, inserting as left child`, [value], traversalOrder));
        current.left.state = 'default';
        clearStates(root);
        frames.push(makeFrame(root, `Successfully inserted ${value}`, [], traversalOrder));
        break;
      }
      frames.push(makeFrame(root, `${value} < ${current.value}, go left`, [current.value], traversalOrder));
      current = current.left;
    } else if (value > current.value) {
      setNodeState(root, current.value, 'visited');
      if (!current.right) {
        current.right = { value, left: null, right: null, state: 'inserting' };
        frames.push(makeFrame(root, `${value} > ${current.value}, inserting as right child`, [value], traversalOrder));
        current.right.state = 'default';
        clearStates(root);
        frames.push(makeFrame(root, `Successfully inserted ${value}`, [], traversalOrder));
        break;
      }
      frames.push(makeFrame(root, `${value} > ${current.value}, go right`, [current.value], traversalOrder));
      current = current.right;
    } else {
      setNodeState(root, current.value, 'found');
      frames.push(makeFrame(root, `${value} already exists in the tree`, [value], traversalOrder));
      clearStates(root);
      break;
    }
  }

  return frames;
}

export function bstSearch(root: TreeNode | null, target: number): TreeAnimationFrame[] {
  const frames: TreeAnimationFrame[] = [];
  const traversalOrder: number[] = [];

  if (!root) {
    frames.push(makeFrame(null, `Tree is empty. Cannot find ${target}.`, [], traversalOrder));
    return frames;
  }

  clearStates(root);
  frames.push(makeFrame(root, `Searching for ${target}`, [], traversalOrder));

  let current: TreeNode | null = root;
  while (current) {
    setNodeState(root, current.value, 'current');
    traversalOrder.push(current.value);
    frames.push(makeFrame(root, `Comparing with ${current.value}`, [current.value], traversalOrder));

    if (target === current.value) {
      setNodeState(root, current.value, 'found');
      frames.push(makeFrame(root, `Found ${target}!`, [target], traversalOrder));
      clearStates(root);
      return frames;
    } else if (target < current.value) {
      setNodeState(root, current.value, 'visited');
      frames.push(makeFrame(root, `${target} < ${current.value}, go left`, [current.value], traversalOrder));
      current = current.left;
    } else {
      setNodeState(root, current.value, 'visited');
      frames.push(makeFrame(root, `${target} > ${current.value}, go right`, [current.value], traversalOrder));
      current = current.right;
    }
  }

  frames.push(makeFrame(root, `${target} not found in the tree`, [], traversalOrder));
  clearStates(root);
  return frames;
}

function findMin(node: TreeNode): TreeNode {
  while (node.left) node = node.left;
  return node;
}

function deleteNode(node: TreeNode | null, value: number): TreeNode | null {
  if (!node) return null;
  if (value < node.value) {
    node.left = deleteNode(node.left, value);
  } else if (value > node.value) {
    node.right = deleteNode(node.right, value);
  } else {
    // Case 1: Leaf node
    if (!node.left && !node.right) return null;
    // Case 2: One child
    if (!node.left) return node.right;
    if (!node.right) return node.left;
    // Case 3: Two children
    const successor = findMin(node.right);
    node.value = successor.value;
    node.right = deleteNode(node.right, successor.value);
  }
  return node;
}

export function bstDelete(root: TreeNode | null, value: number): TreeAnimationFrame[] {
  const frames: TreeAnimationFrame[] = [];
  const traversalOrder: number[] = [];

  if (!root) {
    frames.push(makeFrame(null, `Tree is empty. Cannot delete ${value}.`, [], traversalOrder));
    return frames;
  }

  clearStates(root);
  frames.push(makeFrame(root, `Deleting ${value} from BST`, [], traversalOrder));

  // Search phase
  let current: TreeNode | null = root;
  let found = false;
  while (current) {
    setNodeState(root, current.value, 'current');
    traversalOrder.push(current.value);
    frames.push(makeFrame(root, `Searching: comparing with ${current.value}`, [current.value], traversalOrder));

    if (value === current.value) {
      found = true;
      setNodeState(root, current.value, 'deleting');

      if (!current.left && !current.right) {
        frames.push(makeFrame(root, `Found ${value}! It's a leaf node — removing it`, [value], traversalOrder));
      } else if (!current.left || !current.right) {
        const child = current.left || current.right;
        frames.push(makeFrame(root, `Found ${value}! It has one child (${child!.value}) — replacing`, [value, child!.value], traversalOrder));
      } else {
        const successor = findMin(current.right);
        setNodeState(root, successor.value, 'comparing');
        frames.push(makeFrame(root, `Found ${value}! It has two children. In-order successor is ${successor.value}`, [value, successor.value], traversalOrder));
      }
      break;
    } else if (value < current.value) {
      setNodeState(root, current.value, 'visited');
      frames.push(makeFrame(root, `${value} < ${current.value}, go left`, [current.value], traversalOrder));
      current = current.left;
    } else {
      setNodeState(root, current.value, 'visited');
      frames.push(makeFrame(root, `${value} > ${current.value}, go right`, [current.value], traversalOrder));
      current = current.right;
    }
  }

  if (!found) {
    frames.push(makeFrame(root, `${value} not found in the tree`, [], traversalOrder));
    clearStates(root);
    return frames;
  }

  // Perform deletion
  root = deleteNode(root, value);
  if (root) clearStates(root);
  frames.push(makeFrame(root, `Successfully deleted ${value}`, [], traversalOrder));

  return frames;
}

// --- Traversals ---

export function inorderTraversal(root: TreeNode | null): TreeAnimationFrame[] {
  const frames: TreeAnimationFrame[] = [];
  const traversalOrder: number[] = [];

  if (!root) {
    frames.push(makeFrame(null, 'Tree is empty', [], traversalOrder));
    return frames;
  }

  clearStates(root);
  frames.push(makeFrame(root, 'Starting In-order Traversal (Left → Root → Right)', [], traversalOrder));

  function visit(node: TreeNode | null): void {
    if (!node) return;

    setNodeState(root!, node.value, 'comparing');
    frames.push(makeFrame(root, `Going left from ${node.value}`, [node.value], traversalOrder));
    visit(node.left);

    setNodeState(root!, node.value, 'current');
    traversalOrder.push(node.value);
    frames.push(makeFrame(root, `Visit ${node.value}`, [node.value], traversalOrder));
    setNodeState(root!, node.value, 'visited');

    frames.push(makeFrame(root, `Going right from ${node.value}`, [node.value], traversalOrder));
    visit(node.right);
  }

  visit(root);
  frames.push(makeFrame(root, `In-order traversal complete: [${traversalOrder.join(', ')}]`, [], traversalOrder));
  clearStates(root);
  return frames;
}

export function preorderTraversal(root: TreeNode | null): TreeAnimationFrame[] {
  const frames: TreeAnimationFrame[] = [];
  const traversalOrder: number[] = [];

  if (!root) {
    frames.push(makeFrame(null, 'Tree is empty', [], traversalOrder));
    return frames;
  }

  clearStates(root);
  frames.push(makeFrame(root, 'Starting Pre-order Traversal (Root → Left → Right)', [], traversalOrder));

  function visit(node: TreeNode | null): void {
    if (!node) return;

    setNodeState(root!, node.value, 'current');
    traversalOrder.push(node.value);
    frames.push(makeFrame(root, `Visit ${node.value}`, [node.value], traversalOrder));
    setNodeState(root!, node.value, 'visited');

    frames.push(makeFrame(root, `Going left from ${node.value}`, [node.value], traversalOrder));
    visit(node.left);

    frames.push(makeFrame(root, `Going right from ${node.value}`, [node.value], traversalOrder));
    visit(node.right);
  }

  visit(root);
  frames.push(makeFrame(root, `Pre-order traversal complete: [${traversalOrder.join(', ')}]`, [], traversalOrder));
  clearStates(root);
  return frames;
}

export function postorderTraversal(root: TreeNode | null): TreeAnimationFrame[] {
  const frames: TreeAnimationFrame[] = [];
  const traversalOrder: number[] = [];

  if (!root) {
    frames.push(makeFrame(null, 'Tree is empty', [], traversalOrder));
    return frames;
  }

  clearStates(root);
  frames.push(makeFrame(root, 'Starting Post-order Traversal (Left → Right → Root)', [], traversalOrder));

  function visit(node: TreeNode | null): void {
    if (!node) return;

    frames.push(makeFrame(root, `Going left from ${node.value}`, [node.value], traversalOrder));
    visit(node.left);

    frames.push(makeFrame(root, `Going right from ${node.value}`, [node.value], traversalOrder));
    visit(node.right);

    setNodeState(root!, node.value, 'current');
    traversalOrder.push(node.value);
    frames.push(makeFrame(root, `Visit ${node.value}`, [node.value], traversalOrder));
    setNodeState(root!, node.value, 'visited');
  }

  visit(root);
  frames.push(makeFrame(root, `Post-order traversal complete: [${traversalOrder.join(', ')}]`, [], traversalOrder));
  clearStates(root);
  return frames;
}

export const treeOperationInfo: Record<string, { name: string; time: string; description: string }> = {
  insert: {
    name: 'BST Insert',
    time: 'O(h)',
    description: 'Inserts a new value into the BST by comparing at each node and going left or right until the correct position is found.',
  },
  search: {
    name: 'BST Search',
    time: 'O(h)',
    description: 'Searches for a value by traversing the tree — go left if smaller, right if larger, until found or a null node is reached.',
  },
  delete: {
    name: 'BST Delete',
    time: 'O(h)',
    description: 'Deletes a value from the BST. Handles three cases: leaf node, one child, and two children (uses in-order successor).',
  },
  inorder: {
    name: 'In-order Traversal',
    time: 'O(n)',
    description: 'Visits nodes in Left → Root → Right order, producing a sorted sequence for a BST.',
  },
  preorder: {
    name: 'Pre-order Traversal',
    time: 'O(n)',
    description: 'Visits nodes in Root → Left → Right order, useful for copying or serializing a tree.',
  },
  postorder: {
    name: 'Post-order Traversal',
    time: 'O(n)',
    description: 'Visits nodes in Left → Right → Root order, useful for deleting a tree or evaluating expressions.',
  },
};
