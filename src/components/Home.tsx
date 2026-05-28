import { Link } from 'react-router-dom';
import styles from '../styles/Home.module.css';

const categories = [
  {
    to: '/sorting',
    icon: '📊',
    iconClass: 'cardIconSorting',
    title: 'Sorting Algorithms',
    desc: 'Visualize Bubble, Selection, Insertion, Merge, Quick, and Heap sort with adjustable speed and array size.',
    tags: ['Bubble', 'Quick', 'Merge', 'Heap'],
  },
  {
    to: '/searching',
    icon: '🔍',
    iconClass: 'cardIconSorting',
    title: 'Searching Algorithms',
    desc: 'Watch Linear and Binary search scan through arrays to find target values step by step.',
    tags: ['Linear', 'Binary'],
  },
  {
    to: '/graph',
    icon: '🔗',
    iconClass: 'cardIconGraph',
    title: 'Graph Algorithms',
    desc: 'Explore BFS, DFS, and Dijkstra\'s algorithm with interactive graph generation and D3-powered rendering.',
    tags: ['BFS', 'DFS', 'Dijkstra'],
  },
  {
    to: '/linked-list',
    icon: '🔗',
    iconClass: 'cardIconGraph',
    title: 'Linked List',
    desc: 'Visualize insert, delete, search, and reverse operations on a singly linked list.',
    tags: ['Insert', 'Delete', 'Search', 'Reverse'],
  },
  {
    to: '/stack-queue',
    icon: '📚',
    iconClass: 'cardIconSorting',
    title: 'Stack & Queue',
    desc: 'See push, pop, enqueue, and dequeue operations animated on stack and queue data structures.',
    tags: ['Push', 'Pop', 'Enqueue', 'Dequeue'],
  },
  {
    to: '/tree',
    icon: '🌳',
    iconClass: 'cardIconGraph',
    title: 'Binary Search Tree',
    desc: 'Insert, delete, search and traverse BSTs with in-order, pre-order, and post-order traversals.',
    tags: ['Insert', 'Delete', 'Inorder', 'Preorder'],
  },
  {
    to: '/heap',
    icon: '⛰️',
    iconClass: 'cardIconSorting',
    title: 'Heap',
    desc: 'Build min/max heaps, insert elements, and extract roots with tree and array views synchronized.',
    tags: ['Min Heap', 'Max Heap', 'Heapify'],
  },
  {
    to: '/hashing',
    icon: '#️⃣',
    iconClass: 'cardIconGraph',
    title: 'Hash Tables',
    desc: 'Visualize hash table operations with chaining, linear probing, and quadratic probing collision resolution.',
    tags: ['Chaining', 'Linear Probing', 'Quadratic'],
  },
  {
    to: '/dp',
    icon: '📐',
    iconClass: 'cardIconSorting',
    title: 'Dynamic Programming',
    desc: 'Watch DP tables being filled for Fibonacci, Coin Change, 0/1 Knapsack, and Longest Common Subsequence.',
    tags: ['Fibonacci', 'Knapsack', 'LCS'],
  },
  {
    to: '/backtracking',
    icon: '♛',
    iconClass: 'cardIconGraph',
    title: 'Backtracking',
    desc: 'Solve N-Queens and Sudoku puzzles step by step, watching placement attempts and backtracking.',
    tags: ['N-Queens', 'Sudoku'],
  },
  {
    to: '/string-match',
    icon: '🔤',
    iconClass: 'cardIconSorting',
    title: 'String Matching',
    desc: 'Visualize Naive, KMP, and Rabin-Karp pattern matching algorithms with character-by-character animation.',
    tags: ['Naive', 'KMP', 'Rabin-Karp'],
  },
];

export default function Home() {
  return (
    <div className={styles.home}>
      <div className={styles.hero}>
        <h1 className={styles.title}>Algorithm Visualizer</h1>
        <p className={styles.subtitle}>
          Interactive visualizations to help you understand how data structures and algorithms work.
          Watch step-by-step animations with real-time statistics.
        </p>
      </div>

      <div className={styles.cards}>
        {categories.map((cat) => (
          <Link key={cat.to} to={cat.to} className={styles.card}>
            <div className={styles[cat.iconClass]}>{cat.icon}</div>
            <h2 className={styles.cardTitle}>{cat.title}</h2>
            <p className={styles.cardDesc}>{cat.desc}</p>
            <div className={styles.cardTags}>
              {cat.tags.map((tag) => (
                <span key={tag} className={styles.tag}>{tag}</span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
