import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Loader from './components/Loader';
import AdminGate from './components/AdminGate';
import HomePage from './pages/HomePage';
import ConversationPage from './pages/ConversationPage';
import TemplatesPage from './pages/TemplatesPage';
import CatalogPage from './pages/CatalogPage';

export default function App() {
  const [ready, setReady] = useState(false);
  const currentPath = window.location.pathname.replace(/\/$/, '');
  const isAdmin = currentPath === '/admin';
  const isConversation = currentPath === '/conversation';
  const isTemplates = currentPath === '/templates';
  const isCatalog = currentPath === '/catalog';

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 1250);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <AnimatePresence>{!ready && <Loader key="loader" />}</AnimatePresence>
      {ready && (isAdmin ? <AdminGate /> : isConversation ? <ConversationPage /> : isTemplates ? <TemplatesPage /> : isCatalog ? <CatalogPage /> : <HomePage />)}
    </>
  );
}