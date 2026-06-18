'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useProfile } from '../../../../lib/useProfile';

export default function ProfileSettingsPage() {
  const { profile, loading } = useProfile();
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  if (loading) return <div className="container">Wczytywanie...</div>;

  const displayName = name || profile?.display_name || '';

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setSaved(false);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ display_name: displayName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Błąd zapisu');
      setSaved(true);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 480 }}>
      <Link href="/dashboard/ustawienia" style={{ fontSize: 13, marginBottom: 12, display: 'inline-block' }}>← Ustawienia</Link>
      <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: '1rem' }}>Profil</h1>
      <form onSubmit={handleSave} className="card">
        <div className="field">
          <label className="label">Nazwa wyświetlana</label>
          <input type="text" value={displayName} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label className="label">Rola</label>
          <p style={{ fontSize: 14 }}>{profile?.role === 'admin' ? 'Administrator' : 'Członek rodziny'}</p>
          <p style={{ fontSize: 12, color: '#888780', marginTop: 4 }}>
            Zmianę roli wykonuje administrator bazy danych w panelu Supabase.
          </p>
        </div>
        {error && <p style={{ color: '#a32d2d', fontSize: 13, marginBottom: 12 }}>{error}</p>}
        {saved && <p style={{ color: '#3B6D11', fontSize: 13, marginBottom: 12 }}>Zapisano.</p>}
        <button type="submit" className="primary">Zapisz</button>
      </form>
    </div>
  );
}
