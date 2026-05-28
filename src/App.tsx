import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import Home from './components/Home';
import SortingVisualizer from './components/SortingVisualizer';
import GraphVisualizer from './components/GraphVisualizer';
import styles from './styles/Layout.module.css';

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
          <NavLink
            to="/"
            end
            className={location.pathname === '/' ? styles.navLinkActive : styles.navLink}
          >
            Home
          </NavLink>
          <NavLink
            to="/sorting"
            className={location.pathname === '/sorting' ? styles.navLinkActive : styles.navLink}
          >
            Sorting
          </NavLink>
          <NavLink
            to="/graph"
            className={location.pathname === '/graph' ? styles.navLinkActive : styles.navLink}
          >
            Graphs
          </NavLink>
        </nav>
      </header>

      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/sorting" element={<SortingVisualizer />} />
          <Route path="/graph" element={<GraphVisualizer />} />
        </Routes>
      </main>

      <footer className={styles.footer}>
        Built with React, TypeScript & D3.js — Indupalli Sumanth
      </footer>
    </div>
  );
}
