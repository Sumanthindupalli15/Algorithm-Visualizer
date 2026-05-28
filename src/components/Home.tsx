import { Link } from 'react-router-dom';
import styles from '../styles/Home.module.css';

export default function Home() {
  return (
    <div className={styles.home}>
      <div className={styles.hero}>
        <h1 className={styles.title}>Algorithm Visualizer</h1>
        <p className={styles.subtitle}>
          Interactive visualizations to help you understand how sorting and graph algorithms work.
          Watch step-by-step animations with real-time statistics.
        </p>
      </div>

      <div className={styles.cards}>
        <Link to="/sorting" className={styles.card}>
          <div className={styles.cardIconSorting}>📊</div>
          <h2 className={styles.cardTitle}>Sorting Algorithms</h2>
          <p className={styles.cardDesc}>
            Visualize Bubble, Selection, Insertion, Merge, Quick, and Heap sort
            with adjustable speed and array size.
          </p>
          <div className={styles.cardTags}>
            <span className={styles.tag}>Bubble</span>
            <span className={styles.tag}>Quick</span>
            <span className={styles.tag}>Merge</span>
            <span className={styles.tag}>Heap</span>
          </div>
        </Link>

        <Link to="/graph" className={styles.card}>
          <div className={styles.cardIconGraph}>🔗</div>
          <h2 className={styles.cardTitle}>Graph Algorithms</h2>
          <p className={styles.cardDesc}>
            Explore BFS, DFS, and Dijkstra&apos;s algorithm with interactive
            graph generation and D3-powered rendering.
          </p>
          <div className={styles.cardTags}>
            <span className={styles.tag}>BFS</span>
            <span className={styles.tag}>DFS</span>
            <span className={styles.tag}>Dijkstra</span>
          </div>
        </Link>
      </div>
    </div>
  );
}
