import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import AdminAuthPage from '../pages/AdminAuthPage';
import AdminPage from '../pages/AdminPage';

const ADMIN_EMAILS = ['erinfolamioladimeji2410@gmail.com', 'abdulrahmansofiyyah2@gmail.com'];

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
      const email = session.user.email?.trim().toLowerCase() || '';
      if (!ADMIN_EMAILS.includes(email)) {
        setState('not-admin');
        return;
      }
      const { data: membership, error } = await client
        .from('admin_users')
        .select('user_id')
        .eq('user_id', session.user.id)
        .maybeSingle();
      if (!active) return;
      if (error) { setState('config-error'); return; }
      setState(membership ? 'admin' : 'not-admin');
    };

    client.auth.getSession().then(({ data, error }) => {
      if (error) {
        if (active) setState('config-error');
        return;
      }
      void applySession(data.session);
    });

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      void applySession(session);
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
    return <div className="admin-auth-screen"><section className="admin-auth-card"><span className="eyebrow">D’SAFELABS / ADMIN</span><h1>Admin access unavailable</h1><p>Authentication or admin permissions are not configured correctly.</p></section></div>;
  }
  if (state === 'signed-out') return <AdminAuthPage />;
  if (state === 'not-admin') {
    return <div className="admin-auth-screen"><section className="admin-auth-card"><span className="eyebrow">D’SAFELABS / ADMIN</span><h1>Access restricted</h1><p>This account does not have permission to manage the studio.</p><button className="admin-auth-submit" onClick={signOut}>Sign out</button></section></div>;
  }
  return <AdminPage onSignOut={signOut} />;
}
