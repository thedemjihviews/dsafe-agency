import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import AdminAuthPage from '../pages/AdminAuthPage';
import AdminPage from '../pages/AdminPage';

const ADMIN_EMAIL = 'erinfolamioladimeji2410@gmail.com';

type GateState = 'checking' | 'signed-out' | 'admin' | 'not-admin' | 'config-error';

export default function AdminGate() {
  const [state, setState] = useState<GateState>('checking');

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setState('config-error');
      return;
    }

    let active = true;
    const applySession = async (session: Session | null) => {
      if (!active) return;
      if (!session) {
        setState('signed-out');
        return;
      }
      const { data: membership, error } = await client.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle();
      if (!active) return;
      if (error) { setState('config-error'); return; }
      const allowed = session.user.email?.toLowerCase() === ADMIN_EMAIL && !!membership;
      setState(allowed ? 'admin' : 'not-admin');
    };

    client.auth.getSession().then(async ({ data }) => {
      let session = data.session;
      if (session?.user.email?.toLowerCase() === ADMIN_EMAIL && session.user.app_metadata?.role !== 'admin') {
        const refreshed = await client.auth.refreshSession();
        if (refreshed.data.session) session = refreshed.data.session;
      }
      applySession(session);
    });

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      applySession(session);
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
