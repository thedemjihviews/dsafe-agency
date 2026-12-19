import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Loader from './components/Loader';
import AdminGate from './components/AdminGate';
import HomePage from './pages/HomePage';

export default function App() {
  const [ready, setReady] = useState(false);
  const isAdmin = window.location.pathname.replace(/\/$/, '') === '/admin';

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 1250);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <AnimatePresence>{!ready && <Loader key="loader" />}</AnimatePresence>
      {ready && (isAdmin ? <AdminGate /> : <HomePage />)}
    </>
  );
}