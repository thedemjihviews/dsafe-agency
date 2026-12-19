import { useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import AdminAuthPage from '../pages/AdminAuthPage';
import AdminPage from '../pages/AdminPage';

const ADMIN_EMAIL = 'erinfolamioladimeji2410@gmail.com';

type GateState = 'checking' | 'signed-out' | 'admin' | 'not-admin' | 'config-error';

export default function AdminGate() {
  const [state, setState] = useState<GateState>('checking');

  useEffect(() => {
    if (!supabase) {
      setState('config-error');
      return;
    }

    let active = true;
    const resolveSession = async (session: Session | null) => {
      if (!active) return;
      if (!session) {
        setState('signed-out');
        return;
      }

      let user: User = session.user;
      if (user.email?.toLowerCase() === ADMIN_EMAIL && user.app_metadata?.role !== 'admin') {
        const refreshed = await supabase.auth.refreshSession();
        if (refreshed.data.session) user = refreshed.data.session.user;
      }

      if (!active) return;
      setState(
        user.email?.toLowerCase() === ADMIN_EMAIL && user.app_metadata?.role === 'admin'
          ? 'admin'
          : 'not-admin'
      );
    };

    supabase.auth.getSession().then(({ data }) => resolveSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      void resolveSession(session);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setState('signed-out');
  };

  if (state === 'checking') {
    return <div className="admin-auth-screen"><p>Checking admin access...</p></div>;
  }
  if (state === 'config-error') {
    return <div className="admin-auth-screen"><section className="admin-auth-card"><span className="eyebrow">D’SAFELABS / ADMIN</span><h1>Admin access unavailable</h1><p>Authentication is not configured for this deployment.</p></section></div>;
  }
  if (state === 'signed-out') return <AdminAuthPage />;
  if (state === 'not-admin') {
    return <div className="admin-auth-screen"><section className="admin-auth-card"><span className="eyebrow">D’SAFELABS / ADMIN</span><h1>Access restricted</h1><p>This account does not have permission to manage the studio.</p><button className="admin-auth-submit" onClick={signOut}>Sign out</button></section></div>;
  }
  return <AdminPage onSignOut={signOut} />;
}
