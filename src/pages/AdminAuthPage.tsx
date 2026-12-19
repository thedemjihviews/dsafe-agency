import { useState } from 'react';
import { supabase } from '../lib/supabase';

const ADMIN_EMAILS = ['erinfolamioladimeji2410@gmail.com', 'abdulrahmansofiyyah2@gmail.com'];

export default function AdminAuthPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState(ADMIN_EMAILS[0]);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage('');
    setError('');
    const normalizedEmail = email.trim().toLowerCase();

    if (!ADMIN_EMAILS.includes(normalizedEmail)) {
      setError('This email is not authorised for studio administration.');
      return;
    }
    if (!supabase) {
      setError('Authentication is not configured.');
      return;
    }

    setBusy(true);
    try {
      const result = mode === 'signup'
        ? await supabase.auth.signUp({
            email: normalizedEmail,
            password,
            options: { emailRedirectTo: `${window.location.origin}/admin` }
          })
        : await supabase.auth.signInWithPassword({ email: normalizedEmail, password });

      if (result.error) {
        setError(result.error.message);
      } else if (mode === 'signup' && !result.data.session) {
        setMessage('Registration received. Confirm your email, then sign in here.');
      } else {
        setMessage(mode === 'signup' ? 'Account created. Opening admin...' : 'Signed in. Opening admin...');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-auth-screen">
      <section className="admin-auth-card">
        <a className="wordmark" href="/">D’Safe<span>Labs</span><i>.</i></a>
        <span className="eyebrow">STUDIO CONTROL / SECURE ACCESS</span>
        <h1>{mode === 'signin' ? 'Admin sign in' : 'Create admin account'}</h1>
        <p>Restricted access for authorised D’SafeLabs administrators.</p>
        <form onSubmit={submit} className="admin-auth-form">
          <label>Email address<input type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="email" /></label>
          <label>Password<input type="password" value={password} onChange={event => setPassword(event.target.value)} required minLength={8} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} /></label>
          <button className="admin-auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait...' : mode === 'signin' ? 'Sign in' : 'Create account'}</button>
        </form>
        {error && <p className="admin-auth-error">{error}</p>}
        {message && <p className="admin-auth-message">{message}</p>}
        <button className="admin-auth-switch" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setMessage(''); setError(''); }}>
          {mode === 'signin' ? 'Create an authorised admin account' : 'Already registered? Sign in'}
        </button>
        <a className="admin-auth-back" href="/">Return to website</a>
      </section>
    </main>
  );
}
