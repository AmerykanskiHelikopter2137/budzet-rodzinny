'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabaseBrowser } from '../../lib/supabase-browser';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const supabase = getSupabaseBrowser();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (signInError) {
      setError('Nieprawidłowy e-mail lub hasło.');
      return;
    }
    router.push('/dashboard');
    router.refresh();
  }

  return (
    <div className="container" style={{ paddingTop: '4rem' }}>
      <h1 style={{ fontSize: '22px', fontWeight: 500, marginBottom: '1.5rem', textAlign: 'center' }}>
        Budżet rodzinny
      </h1>
      <form onSubmit={handleLogin} className="card">
        <div className="field">
          <label className="label">E-mail</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label className="label">Hasło</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {error && <p style={{ color: '#a32d2d', fontSize: '13px', marginBottom: '12px' }}>{error}</p>}
        <button type="submit" className="primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Logowanie...' : 'Zaloguj się'}
        </button>
      </form>
      <p style={{ fontSize: '13px', color: '#5f5e5a', textAlign: 'center' }}>
        Konta tworzy administrator rodziny w panelu Supabase — nie ma tu publicznej rejestracji.
      </p>
    </div>
  );
}
