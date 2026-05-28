export type CharState = 'default' | 'comparing' | 'matched' | 'mismatched' | 'found' | 'pattern';

export interface StringMatchFrame {
  text: string;
  pattern: string;
  textStates: CharState[];
  patternStates: CharState[];
  patternOffset: number;
  description: string;
  comparisons: number;
  lpsTable?: number[];
  lpsStates?: CharState[];
  hashText?: number;
  hashPattern?: number;
  algorithm: string;
}

function defaultTextStates(n: number): CharState[] {
  return Array(n).fill('default');
}

function defaultPatternStates(n: number): CharState[] {
  return Array(n).fill('pattern');
}

// ─── Naive Search ────────────────────────────────────────────────────────────

export function naiveSearch(text: string, pattern: string): StringMatchFrame[] {
  const frames: StringMatchFrame[] = [];
  const n = text.length;
  const m = pattern.length;
  let comparisons = 0;

  frames.push({
    text, pattern,
    textStates: defaultTextStates(n),
    patternStates: defaultPatternStates(m),
    patternOffset: 0,
    description: `Starting Naive search: text length=${n}, pattern length=${m}`,
    comparisons,
    algorithm: 'Naive',
  });

  for (let i = 0; i <= n - m; i++) {
    let j = 0;
    while (j < m) {
      comparisons++;
      const ts = defaultTextStates(n);
      const ps = defaultPatternStates(m);

      // highlight comparing positions
      ts[i + j] = 'comparing';
      ps[j] = 'comparing';

      if (text[i + j] === pattern[j]) {
        ts[i + j] = 'matched';
        ps[j] = 'matched';
        // mark previously matched chars
        for (let k = 0; k < j; k++) {
          ts[i + k] = 'matched';
          ps[k] = 'matched';
        }
        frames.push({
          text, pattern,
          textStates: ts,
          patternStates: ps,
          patternOffset: i,
          description: `Offset ${i}: text[${i + j}]='${text[i + j]}' == pattern[${j}]='${pattern[j]}' ✓`,
          comparisons,
          algorithm: 'Naive',
        });
        j++;
      } else {
        // mark previously matched chars
        for (let k = 0; k < j; k++) {
          ts[i + k] = 'matched';
          ps[k] = 'matched';
        }
        ts[i + j] = 'mismatched';
        ps[j] = 'mismatched';
        frames.push({
          text, pattern,
          textStates: ts,
          patternStates: ps,
          patternOffset: i,
          description: `Offset ${i}: text[${i + j}]='${text[i + j]}' != pattern[${j}]='${pattern[j]}' ✗ — shift right`,
          comparisons,
          algorithm: 'Naive',
        });
        break;
      }
    }

    if (j === m) {
      const ts = defaultTextStates(n);
      const ps = defaultPatternStates(m);
      for (let k = 0; k < m; k++) {
        ts[i + k] = 'found';
        ps[k] = 'found';
      }
      frames.push({
        text, pattern,
        textStates: ts,
        patternStates: ps,
        patternOffset: i,
        description: `Pattern found at index ${i}!`,
        comparisons,
        algorithm: 'Naive',
      });
    }
  }

  frames.push({
    text, pattern,
    textStates: defaultTextStates(n),
    patternStates: defaultPatternStates(m),
    patternOffset: 0,
    description: `Naive search complete. Total comparisons: ${comparisons}`,
    comparisons,
    algorithm: 'Naive',
  });

  return frames;
}

// ─── KMP Search ──────────────────────────────────────────────────────────────

function buildLPSFrames(pattern: string): { lps: number[]; frames: StringMatchFrame[] } {
  const m = pattern.length;
  const lps = Array(m).fill(0);
  const frames: StringMatchFrame[] = [];
  let comparisons = 0;

  const lpsStates = (): CharState[] => Array(m).fill('default');

  frames.push({
    text: '', pattern,
    textStates: [],
    patternStates: defaultPatternStates(m),
    patternOffset: 0,
    description: 'KMP Phase 1: Building LPS (Longest Proper Prefix which is also Suffix) table',
    comparisons,
    lpsTable: [...lps],
    lpsStates: lpsStates(),
    algorithm: 'KMP',
  });

  let length = 0;
  let i = 1;

  while (i < m) {
    comparisons++;
    const ls = lpsStates();
    const ps = defaultPatternStates(m);

    if (pattern[i] === pattern[length]) {
      length++;
      lps[i] = length;
      ls[i] = 'matched';
      ps[i] = 'comparing';
      ps[length - 1] = 'comparing';
      frames.push({
        text: '', pattern,
        textStates: [],
        patternStates: ps,
        patternOffset: 0,
        description: `LPS: pattern[${i}]='${pattern[i]}' == pattern[${length - 1}]='${pattern[length - 1]}' → lps[${i}]=${length}`,
        comparisons,
        lpsTable: [...lps],
        lpsStates: ls,
        algorithm: 'KMP',
      });
      i++;
    } else {
      ls[i] = 'mismatched';
      ps[i] = 'comparing';
      if (length > 0) ps[length] = 'comparing';
      if (length !== 0) {
        frames.push({
          text: '', pattern,
          textStates: [],
          patternStates: ps,
          patternOffset: 0,
          description: `LPS: pattern[${i}]='${pattern[i]}' != pattern[${length}]='${pattern[length]}' → fallback length=${lps[length - 1]}`,
          comparisons,
          lpsTable: [...lps],
          lpsStates: ls,
          algorithm: 'KMP',
        });
        length = lps[length - 1];
      } else {
        lps[i] = 0;
        frames.push({
          text: '', pattern,
          textStates: [],
          patternStates: ps,
          patternOffset: 0,
          description: `LPS: pattern[${i}]='${pattern[i]}' != pattern[0]='${pattern[0]}' → lps[${i}]=0`,
          comparisons,
          lpsTable: [...lps],
          lpsStates: ls,
          algorithm: 'KMP',
        });
        i++;
      }
    }
  }

  const finalLs = lpsStates();
  for (let k = 0; k < m; k++) finalLs[k] = 'matched';
  frames.push({
    text: '', pattern,
    textStates: [],
    patternStates: defaultPatternStates(m),
    patternOffset: 0,
    description: `LPS table complete: [${lps.join(', ')}]`,
    comparisons,
    lpsTable: [...lps],
    lpsStates: finalLs,
    algorithm: 'KMP',
  });

  return { lps, frames };
}

export function kmpSearch(text: string, pattern: string): StringMatchFrame[] {
  const n = text.length;
  const m = pattern.length;

  const { lps, frames: lpsFrames } = buildLPSFrames(pattern);
  const frames: StringMatchFrame[] = [...lpsFrames];
  let comparisons = lpsFrames[lpsFrames.length - 1].comparisons;

  frames.push({
    text, pattern,
    textStates: defaultTextStates(n),
    patternStates: defaultPatternStates(m),
    patternOffset: 0,
    description: 'KMP Phase 2: Searching text using LPS table',
    comparisons,
    lpsTable: lps,
    algorithm: 'KMP',
  });

  let i = 0;
  let j = 0;

  while (i < n) {
    comparisons++;
    const ts = defaultTextStates(n);
    const ps = defaultPatternStates(m);

    // highlight previously matched
    for (let k = 0; k < j; k++) {
      ts[i - j + k] = 'matched';
      ps[k] = 'matched';
    }

    ts[i] = 'comparing';
    ps[j] = 'comparing';

    if (text[i] === pattern[j]) {
      ts[i] = 'matched';
      ps[j] = 'matched';
      frames.push({
        text, pattern,
        textStates: ts,
        patternStates: ps,
        patternOffset: i - j,
        description: `text[${i}]='${text[i]}' == pattern[${j}]='${pattern[j]}' ✓`,
        comparisons,
        lpsTable: lps,
        algorithm: 'KMP',
      });
      i++;
      j++;

      if (j === m) {
        const foundTs = defaultTextStates(n);
        const foundPs = defaultPatternStates(m);
        for (let k = 0; k < m; k++) {
          foundTs[i - m + k] = 'found';
          foundPs[k] = 'found';
        }
        frames.push({
          text, pattern,
          textStates: foundTs,
          patternStates: foundPs,
          patternOffset: i - m,
          description: `Pattern found at index ${i - m}!`,
          comparisons,
          lpsTable: lps,
          algorithm: 'KMP',
        });
        j = lps[j - 1];
      }
    } else {
      ts[i] = 'mismatched';
      ps[j] = 'mismatched';

      if (j !== 0) {
        frames.push({
          text, pattern,
          textStates: ts,
          patternStates: ps,
          patternOffset: i - j,
          description: `text[${i}]='${text[i]}' != pattern[${j}]='${pattern[j]}' ✗ — use lps[${j - 1}]=${lps[j - 1]}`,
          comparisons,
          lpsTable: lps,
          algorithm: 'KMP',
        });
        j = lps[j - 1];
      } else {
        frames.push({
          text, pattern,
          textStates: ts,
          patternStates: ps,
          patternOffset: i,
          description: `text[${i}]='${text[i]}' != pattern[0]='${pattern[0]}' ✗ — advance text pointer`,
          comparisons,
          lpsTable: lps,
          algorithm: 'KMP',
        });
        i++;
      }
    }
  }

  frames.push({
    text, pattern,
    textStates: defaultTextStates(n),
    patternStates: defaultPatternStates(m),
    patternOffset: 0,
    description: `KMP search complete. Total comparisons: ${comparisons}`,
    comparisons,
    lpsTable: lps,
    algorithm: 'KMP',
  });

  return frames;
}

// ─── Rabin-Karp Search ───────────────────────────────────────────────────────

const RK_BASE = 256;
const RK_MOD = 101;

export function rabinKarpSearch(text: string, pattern: string): StringMatchFrame[] {
  const frames: StringMatchFrame[] = [];
  const n = text.length;
  const m = pattern.length;
  let comparisons = 0;

  if (m > n) {
    frames.push({
      text, pattern,
      textStates: defaultTextStates(n),
      patternStates: defaultPatternStates(m),
      patternOffset: 0,
      description: 'Pattern is longer than text — no match possible.',
      comparisons,
      hashText: 0,
      hashPattern: 0,
      algorithm: 'Rabin-Karp',
    });
    return frames;
  }

  // compute h = pow(base, m-1) % mod
  let h = 1;
  for (let i = 0; i < m - 1; i++) h = (h * RK_BASE) % RK_MOD;

  // initial hash values
  let hashPattern = 0;
  let hashText = 0;
  for (let i = 0; i < m; i++) {
    hashPattern = (RK_BASE * hashPattern + pattern.charCodeAt(i)) % RK_MOD;
    hashText = (RK_BASE * hashText + text.charCodeAt(i)) % RK_MOD;
  }

  frames.push({
    text, pattern,
    textStates: defaultTextStates(n),
    patternStates: defaultPatternStates(m),
    patternOffset: 0,
    description: `Rabin-Karp: initial hash(pattern)=${hashPattern}, hash(text[0..${m - 1}])=${hashText}`,
    comparisons,
    hashText,
    hashPattern,
    algorithm: 'Rabin-Karp',
  });

  for (let i = 0; i <= n - m; i++) {
    const ts = defaultTextStates(n);
    const ps = defaultPatternStates(m);

    // highlight current window
    for (let k = 0; k < m; k++) ts[i + k] = 'comparing';

    if (hashText === hashPattern) {
      frames.push({
        text, pattern,
        textStates: ts,
        patternStates: ps,
        patternOffset: i,
        description: `Hash match at offset ${i}! hash(text)=${hashText} == hash(pattern)=${hashPattern} — verifying characters...`,
        comparisons,
        hashText,
        hashPattern,
        algorithm: 'Rabin-Karp',
      });

      let match = true;
      for (let j = 0; j < m; j++) {
        comparisons++;
        const vs = defaultTextStates(n);
        const vp = defaultPatternStates(m);
        for (let k = 0; k < j; k++) {
          vs[i + k] = 'matched';
          vp[k] = 'matched';
        }
        vs[i + j] = 'comparing';
        vp[j] = 'comparing';

        if (text[i + j] !== pattern[j]) {
          vs[i + j] = 'mismatched';
          vp[j] = 'mismatched';
          frames.push({
            text, pattern,
            textStates: vs,
            patternStates: vp,
            patternOffset: i,
            description: `Verify: text[${i + j}]='${text[i + j]}' != pattern[${j}]='${pattern[j]}' ✗ — spurious hit`,
            comparisons,
            hashText,
            hashPattern,
            algorithm: 'Rabin-Karp',
          });
          match = false;
          break;
        } else {
          vs[i + j] = 'matched';
          vp[j] = 'matched';
          frames.push({
            text, pattern,
            textStates: vs,
            patternStates: vp,
            patternOffset: i,
            description: `Verify: text[${i + j}]='${text[i + j]}' == pattern[${j}]='${pattern[j]}' ✓`,
            comparisons,
            hashText,
            hashPattern,
            algorithm: 'Rabin-Karp',
          });
        }
      }

      if (match) {
        const foundTs = defaultTextStates(n);
        const foundPs = defaultPatternStates(m);
        for (let k = 0; k < m; k++) {
          foundTs[i + k] = 'found';
          foundPs[k] = 'found';
        }
        frames.push({
          text, pattern,
          textStates: foundTs,
          patternStates: foundPs,
          patternOffset: i,
          description: `Pattern found at index ${i}!`,
          comparisons,
          hashText,
          hashPattern,
          algorithm: 'Rabin-Karp',
        });
      }
    } else {
      frames.push({
        text, pattern,
        textStates: ts,
        patternStates: ps,
        patternOffset: i,
        description: `Offset ${i}: hash(text)=${hashText} != hash(pattern)=${hashPattern} — skip`,
        comparisons,
        hashText,
        hashPattern,
        algorithm: 'Rabin-Karp',
      });
    }

    // compute hash for next window
    if (i < n - m) {
      hashText = (RK_BASE * (hashText - text.charCodeAt(i) * h) + text.charCodeAt(i + m)) % RK_MOD;
      if (hashText < 0) hashText += RK_MOD;
    }
  }

  frames.push({
    text, pattern,
    textStates: defaultTextStates(n),
    patternStates: defaultPatternStates(m),
    patternOffset: 0,
    description: `Rabin-Karp search complete. Total comparisons: ${comparisons}`,
    comparisons,
    hashText,
    hashPattern,
    algorithm: 'Rabin-Karp',
  });

  return frames;
}

// ─── Algorithm Info ──────────────────────────────────────────────────────────

export const stringAlgorithmInfo: Record<string, { name: string; time: string; space: string; description: string }> = {
  naive: {
    name: 'Naive (Brute Force)',
    time: 'O(n·m)',
    space: 'O(1)',
    description: 'Slides the pattern over the text one position at a time and checks for a match at each position.',
  },
  kmp: {
    name: 'KMP (Knuth-Morris-Pratt)',
    time: 'O(n + m)',
    space: 'O(m)',
    description: 'Uses a precomputed LPS (Longest Proper Prefix which is also Suffix) table to skip redundant comparisons.',
  },
  rabinKarp: {
    name: 'Rabin-Karp',
    time: 'O(n + m) avg, O(n·m) worst',
    space: 'O(1)',
    description: 'Uses rolling hash to quickly filter non-matching positions and only verifies characters on hash matches.',
  },
};
