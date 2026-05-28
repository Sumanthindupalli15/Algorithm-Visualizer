import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import Home from './components/Home';
import SortingVisualizer from './components/SortingVisualizer';
import GraphVisualizer from './components/GraphVisualizer';
import SearchingVisualizer from './components/SearchingVisualizer';
import LinkedListVisualizer from './components/LinkedListVisualizer';
import StackQueueVisualizer from './components/StackQueueVisualizer';
import TreeVisualizer from './components/TreeVisualizer';
import HeapVisualizer from './components/HeapVisualizer';
import HashingVisualizer from './components/HashingVisualizer';
import DPVisualizer from './components/DPVisualizer';
import BacktrackingVisualizer from './components/BacktrackingVisualizer';
import StringMatchVisualizer from './components/StringMatchVisualizer';
import styles from './styles/Layout.module.css';

const navItems = [
  { to: '/', label: 'Home', exact: true },
  { to: '/sorting', label: 'Sorting' },
  { to: '/searching', label: 'Searching' },
  { to: '/graph', label: 'Graphs' },
  { to: '/linked-list', label: 'Linked List' },
  { to: '/stack-queue', label: 'Stack & Queue' },
  { to: '/tree', label: 'Trees' },
  { to: '/heap', label: 'Heap' },
  { to: '/hashing', label: 'Hashing' },
  { to: '/dp', label: 'DP' },
  { to: '/backtracking', label: 'Backtracking' },
  { to: '/string-match', label: 'String Match' },
];

export default function App() {
  const location = useLocation();

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <NavLink to="/" className={styles.logo}>
          <div className={styles.logoIcon}>AV</div>
          Algorithm Visualizer
        </NavLink>
        <nav className={styles.nav}>
          {navItems.map(({ to, label, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              className={
                (exact ? location.pathname === to : location.pathname.startsWith(to))
                  ? styles.navLinkActive
                  : styles.navLink
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/sorting" element={<SortingVisualizer />} />
          <Route path="/searching" element={<SearchingVisualizer />} />
          <Route path="/graph" element={<GraphVisualizer />} />
          <Route path="/linked-list" element={<LinkedListVisualizer />} />
          <Route path="/stack-queue" element={<StackQueueVisualizer />} />
          <Route path="/tree" element={<TreeVisualizer />} />
          <Route path="/heap" element={<HeapVisualizer />} />
          <Route path="/hashing" element={<HashingVisualizer />} />
          <Route path="/dp" element={<DPVisualizer />} />
          <Route path="/backtracking" element={<BacktrackingVisualizer />} />
          <Route path="/string-match" element={<StringMatchVisualizer />} />
        </Routes>
      </main>

      <footer className={styles.footer}>
        Built with React, TypeScript & D3.js — Indupalli Sumanth
      </footer>
    </div>
  );
}
