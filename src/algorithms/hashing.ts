export type BucketState = 'default' | 'hashing' | 'collision' | 'placed' | 'searching' | 'found' | 'empty';

export interface HashEntry {
  key: number;
  state: BucketState;
}

export interface HashAnimationFrame {
  table: (HashEntry | null)[];
  chains: HashEntry[][];
  description: string;
  currentHash: number;
  method: 'chaining' | 'linear-probing' | 'quadratic-probing';
  operation: string;
}

function hashFunction(key: number, tableSize: number): number {
  return ((key % tableSize) + tableSize) % tableSize;
}

function snapshotTable(table: (HashEntry | null)[]): (HashEntry | null)[] {
  return table.map((e) => (e ? { ...e } : null));
}

function snapshotChains(chains: HashEntry[][]): HashEntry[][] {
  return chains.map((chain) => chain.map((e) => ({ ...e })));
}

function createFrame(
  table: (HashEntry | null)[],
  chains: HashEntry[][],
  description: string,
  currentHash: number,
  method: HashAnimationFrame['method'],
  operation: string
): HashAnimationFrame {
  return {
    table: snapshotTable(table),
    chains: snapshotChains(chains),
    description,
    currentHash,
    method,
    operation,
  };
}

function resetStates(table: (HashEntry | null)[], chains: HashEntry[][]) {
  for (let i = 0; i < table.length; i++) {
    if (table[i]) table[i]!.state = 'default';
  }
  for (const chain of chains) {
    for (const entry of chain) {
      entry.state = 'default';
    }
  }
}

// ─── INSERT ─────────────────────────────────────────────────────────────────

export function hashInsert(
  table: (number | null)[],
  chains: number[][],
  value: number,
  tableSize: number,
  method: string
): HashAnimationFrame[] {
  const m = method as HashAnimationFrame['method'];
  const frames: HashAnimationFrame[] = [];

  const ht: (HashEntry | null)[] = table.map((v) =>
    v !== null ? { key: v, state: 'default' as BucketState } : null
  );
  const ch: HashEntry[][] = chains.map((c) =>
    c.map((v) => ({ key: v, state: 'default' as BucketState }))
  );

  const h = hashFunction(value, tableSize);

  // Show initial state
  frames.push(createFrame(ht, ch, `Inserting ${value}`, -1, m, 'insert'));

  // Show hash computation
  frames.push(
    createFrame(ht, ch, `h(${value}) = ${value} % ${tableSize} = ${h}`, h, m, 'insert')
  );

  if (m === 'chaining') {
    // Highlight the bucket
    if (ch[h].length > 0) {
      for (const entry of ch[h]) entry.state = 'collision';
      frames.push(
        createFrame(ht, ch, `Collision at index ${h} — appending to chain`, h, m, 'insert')
      );
      for (const entry of ch[h]) entry.state = 'default';
    }
    ch[h].push({ key: value, state: 'hashing' });
    frames.push(createFrame(ht, ch, `Hashing ${value} into bucket ${h}`, h, m, 'insert'));
    ch[h][ch[h].length - 1].state = 'placed';
    frames.push(createFrame(ht, ch, `Placed ${value} in bucket ${h}`, h, m, 'insert'));
    resetStates(ht, ch);
    frames.push(createFrame(ht, ch, `Insert complete`, -1, m, 'insert'));
  } else if (m === 'linear-probing') {
    let idx = h;
    let probes = 0;

    while (ht[idx] !== null) {
      ht[idx]!.state = 'collision';
      probes++;
      frames.push(
        createFrame(ht, ch, `Index ${idx} occupied (${ht[idx]!.key}) — linear probe`, idx, m, 'insert')
      );
      ht[idx]!.state = 'default';
      idx = (idx + 1) % tableSize;
      if (probes >= tableSize) {
        frames.push(createFrame(ht, ch, `Table is full — cannot insert ${value}`, -1, m, 'insert'));
        return frames;
      }
    }

    ht[idx] = { key: value, state: 'hashing' };
    frames.push(createFrame(ht, ch, `Index ${idx} is empty — hashing ${value}`, idx, m, 'insert'));
    ht[idx]!.state = 'placed';
    frames.push(createFrame(ht, ch, `Placed ${value} at index ${idx}`, idx, m, 'insert'));
    resetStates(ht, ch);
    frames.push(createFrame(ht, ch, `Insert complete`, -1, m, 'insert'));
  } else {
    // quadratic probing
    let i = 0;

    while (i < tableSize) {
      const idx = (h + i * i) % tableSize;
      if (ht[idx] === null) {
        ht[idx] = { key: value, state: 'hashing' };
        frames.push(
          createFrame(ht, ch, `Index ${idx} is empty — hashing ${value}`, idx, m, 'insert')
        );
        ht[idx]!.state = 'placed';
        frames.push(createFrame(ht, ch, `Placed ${value} at index ${idx}`, idx, m, 'insert'));
        resetStates(ht, ch);
        frames.push(createFrame(ht, ch, `Insert complete`, -1, m, 'insert'));
        return frames;
      }
      ht[idx]!.state = 'collision';
      frames.push(
        createFrame(
          ht,
          ch,
          `Index ${idx} occupied (${ht[idx]!.key}) — quadratic probe i=${i}`,
          idx,
          m,
          'insert'
        )
      );
      ht[idx]!.state = 'default';
      i++;
    }
    frames.push(createFrame(ht, ch, `Could not insert ${value} — table full or cycle`, -1, m, 'insert'));
  }

  return frames;
}

// ─── SEARCH ─────────────────────────────────────────────────────────────────

export function hashSearch(
  table: (number | null)[],
  chains: number[][],
  target: number,
  tableSize: number,
  method: string
): HashAnimationFrame[] {
  const m = method as HashAnimationFrame['method'];
  const frames: HashAnimationFrame[] = [];

  const ht: (HashEntry | null)[] = table.map((v) =>
    v !== null ? { key: v, state: 'default' as BucketState } : null
  );
  const ch: HashEntry[][] = chains.map((c) =>
    c.map((v) => ({ key: v, state: 'default' as BucketState }))
  );

  const h = hashFunction(target, tableSize);

  frames.push(createFrame(ht, ch, `Searching for ${target}`, -1, m, 'search'));
  frames.push(
    createFrame(ht, ch, `h(${target}) = ${target} % ${tableSize} = ${h}`, h, m, 'search')
  );

  if (m === 'chaining') {
    if (ch[h].length === 0) {
      frames.push(createFrame(ht, ch, `Bucket ${h} is empty — ${target} not found`, h, m, 'search'));
      return frames;
    }
    for (let i = 0; i < ch[h].length; i++) {
      ch[h][i].state = 'searching';
      frames.push(
        createFrame(ht, ch, `Checking chain[${h}][${i}] = ${ch[h][i].key}`, h, m, 'search')
      );
      if (ch[h][i].key === target) {
        ch[h][i].state = 'found';
        frames.push(createFrame(ht, ch, `Found ${target} in bucket ${h}`, h, m, 'search'));
        return frames;
      }
      ch[h][i].state = 'default';
    }
    frames.push(createFrame(ht, ch, `${target} not found in bucket ${h}`, h, m, 'search'));
  } else if (m === 'linear-probing') {
    let idx = h;
    let probes = 0;
    while (probes < tableSize) {
      if (ht[idx] === null) {
        frames.push(createFrame(ht, ch, `Index ${idx} is empty — ${target} not found`, idx, m, 'search'));
        return frames;
      }
      ht[idx]!.state = 'searching';
      frames.push(createFrame(ht, ch, `Checking index ${idx} = ${ht[idx]!.key}`, idx, m, 'search'));
      if (ht[idx]!.key === target) {
        ht[idx]!.state = 'found';
        frames.push(createFrame(ht, ch, `Found ${target} at index ${idx}`, idx, m, 'search'));
        return frames;
      }
      ht[idx]!.state = 'default';
      idx = (idx + 1) % tableSize;
      probes++;
    }
    frames.push(createFrame(ht, ch, `${target} not found after full scan`, -1, m, 'search'));
  } else {
    // quadratic probing
    let i = 0;
    while (i < tableSize) {
      const idx = (h + i * i) % tableSize;
      if (ht[idx] === null) {
        frames.push(createFrame(ht, ch, `Index ${idx} is empty — ${target} not found`, idx, m, 'search'));
        return frames;
      }
      ht[idx]!.state = 'searching';
      frames.push(
        createFrame(ht, ch, `Checking index ${idx} = ${ht[idx]!.key} (probe i=${i})`, idx, m, 'search')
      );
      if (ht[idx]!.key === target) {
        ht[idx]!.state = 'found';
        frames.push(createFrame(ht, ch, `Found ${target} at index ${idx}`, idx, m, 'search'));
        return frames;
      }
      ht[idx]!.state = 'default';
      i++;
    }
    frames.push(createFrame(ht, ch, `${target} not found after quadratic probing`, -1, m, 'search'));
  }

  return frames;
}

// ─── DELETE ─────────────────────────────────────────────────────────────────

export function hashDelete(
  table: (number | null)[],
  chains: number[][],
  target: number,
  tableSize: number,
  method: string
): HashAnimationFrame[] {
  const m = method as HashAnimationFrame['method'];
  const frames: HashAnimationFrame[] = [];

  const ht: (HashEntry | null)[] = table.map((v) =>
    v !== null ? { key: v, state: 'default' as BucketState } : null
  );
  const ch: HashEntry[][] = chains.map((c) =>
    c.map((v) => ({ key: v, state: 'default' as BucketState }))
  );

  const h = hashFunction(target, tableSize);

  frames.push(createFrame(ht, ch, `Deleting ${target}`, -1, m, 'delete'));
  frames.push(
    createFrame(ht, ch, `h(${target}) = ${target} % ${tableSize} = ${h}`, h, m, 'delete')
  );

  if (m === 'chaining') {
    for (let i = 0; i < ch[h].length; i++) {
      ch[h][i].state = 'searching';
      frames.push(
        createFrame(ht, ch, `Checking chain[${h}][${i}] = ${ch[h][i].key}`, h, m, 'delete')
      );
      if (ch[h][i].key === target) {
        ch[h][i].state = 'found';
        frames.push(createFrame(ht, ch, `Found ${target} — removing from chain`, h, m, 'delete'));
        ch[h].splice(i, 1);
        frames.push(createFrame(ht, ch, `Deleted ${target} from bucket ${h}`, h, m, 'delete'));
        resetStates(ht, ch);
        frames.push(createFrame(ht, ch, `Delete complete`, -1, m, 'delete'));
        return frames;
      }
      ch[h][i].state = 'default';
    }
    frames.push(createFrame(ht, ch, `${target} not found in bucket ${h}`, h, m, 'delete'));
  } else if (m === 'linear-probing') {
    let idx = h;
    let probes = 0;
    while (probes < tableSize) {
      if (ht[idx] === null) {
        frames.push(createFrame(ht, ch, `Index ${idx} is empty — ${target} not found`, idx, m, 'delete'));
        return frames;
      }
      ht[idx]!.state = 'searching';
      frames.push(createFrame(ht, ch, `Checking index ${idx} = ${ht[idx]!.key}`, idx, m, 'delete'));
      if (ht[idx]!.key === target) {
        ht[idx]!.state = 'found';
        frames.push(createFrame(ht, ch, `Found ${target} at index ${idx} — removing`, idx, m, 'delete'));
        ht[idx] = null;
        frames.push(createFrame(ht, ch, `Deleted ${target} from index ${idx}`, idx, m, 'delete'));
        resetStates(ht, ch);
        frames.push(createFrame(ht, ch, `Delete complete`, -1, m, 'delete'));
        return frames;
      }
      ht[idx]!.state = 'default';
      idx = (idx + 1) % tableSize;
      probes++;
    }
    frames.push(createFrame(ht, ch, `${target} not found after full scan`, -1, m, 'delete'));
  } else {
    // quadratic probing
    let i = 0;
    while (i < tableSize) {
      const idx = (h + i * i) % tableSize;
      if (ht[idx] === null) {
        frames.push(createFrame(ht, ch, `Index ${idx} is empty — ${target} not found`, idx, m, 'delete'));
        return frames;
      }
      ht[idx]!.state = 'searching';
      frames.push(
        createFrame(ht, ch, `Checking index ${idx} = ${ht[idx]!.key} (probe i=${i})`, idx, m, 'delete')
      );
      if (ht[idx]!.key === target) {
        ht[idx]!.state = 'found';
        frames.push(createFrame(ht, ch, `Found ${target} at index ${idx} — removing`, idx, m, 'delete'));
        ht[idx] = null;
        frames.push(createFrame(ht, ch, `Deleted ${target} from index ${idx}`, idx, m, 'delete'));
        resetStates(ht, ch);
        frames.push(createFrame(ht, ch, `Delete complete`, -1, m, 'delete'));
        return frames;
      }
      ht[idx]!.state = 'default';
      i++;
    }
    frames.push(createFrame(ht, ch, `${target} not found after quadratic probing`, -1, m, 'delete'));
  }

  return frames;
}

// ─── INFO & DATA ────────────────────────────────────────────────────────────

export const hashOperationInfo: Record<string, { name: string; description: string; complexity: string }> = {
  chaining: {
    name: 'Separate Chaining',
    description:
      'Each bucket stores a linked list of entries. Collisions are handled by appending to the list at the hashed index.',
    complexity: 'Average O(1), Worst O(n)',
  },
  'linear-probing': {
    name: 'Linear Probing',
    description:
      'On collision, probe sequentially (index + 1, index + 2, …) until an empty slot is found. Prone to primary clustering.',
    complexity: 'Average O(1), Worst O(n)',
  },
  'quadratic-probing': {
    name: 'Quadratic Probing',
    description:
      'On collision, probe at index + 1², index + 2², index + 3², … Reduces primary clustering but may not visit all slots.',
    complexity: 'Average O(1), Worst O(n)',
  },
};

export function generateHashData(count: number): number[] {
  const values: number[] = [];
  const used = new Set<number>();
  while (values.length < count) {
    const v = Math.floor(Math.random() * 99) + 1;
    if (!used.has(v)) {
      used.add(v);
      values.push(v);
    }
  }
  return values;
}
