'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function CategoriesSettingsClient({ initialCategories }) {
  const [categories, setCategories] = useState(initialCategories);
  const [newName, setNewName] = useState('');
  const [newKind, setNewKind] = useState('wydatek');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [error, setError] = useState('');

  async function handleAdd(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    setError('');
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim(), kind: newKind }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Błąd dodawania');
      setCategories([...categories, data.category].sort((a, b) => a.name.localeCompare(b.name)));
      setNewName('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function saveEdit(id) {
    setError('');
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Błąd zapisu');
      setCategories(categories.map((c) => (c.id === id ? data.category : c)));
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Usunąć kategorię? Transakcje przypisane do niej zostaną oznaczone jako bez kategorii.')) return;
    setError('');
    try {
      const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Błąd usuwania');
      setCategories(categories.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 540 }}>
      <Link href="/dashboard/ustawienia" style={{ fontSize: 13, marginBottom: 12, display: 'inline-block' }}>← Ustawienia</Link>
      <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: '1rem' }}>Kategorie</h1>

      <form onSubmit={handleAdd} className="card" style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
        <div style={{ flex: 1 }}>
          <label className="label">Nowa kategoria</label>
          <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="np. Subskrypcje" />
        </div>
        <select value={newKind} onChange={(e) => setNewKind(e.target.value)} style={{ width: 'auto' }}>
          <option value="wydatek">Wydatek</option>
          <option value="przychod">Przychód</option>
          <option value="oba">Oba</option>
        </select>
        <button type="submit" className="primary">Dodaj</button>
      </form>

      {error && <p style={{ color: '#a32d2d', fontSize: 13, marginBottom: 12 }}>{error}</p>}

      <div className="card">
        {categories.map((cat) => (
          <div key={cat.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1efe8' }}>
            {editingId === cat.id ? (
              <>
                <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} style={{ flex: 1, marginRight: 8 }} autoFocus />
                <button onClick={() => saveEdit(cat.id)} style={{ fontSize: 12, marginRight: 4 }}>Zapisz</button>
                <button onClick={() => setEditingId(null)} style={{ fontSize: 12 }}>Anuluj</button>
              </>
            ) : (
              <>
                <span style={{ fontSize: 14 }}>
                  <i className={`ti ${cat.icon || 'ti-tag'}`} style={{ marginRight: 8, color: '#888780' }}></i>
                  {cat.name}
                  {cat.created_by_ai && <span style={{ fontSize: 10, color: '#534AB7', marginLeft: 6 }}>AI</span>}
                </span>
                <div>
                  <button onClick={() => { setEditingId(cat.id); setEditName(cat.name); }} style={{ fontSize: 12, padding: '4px 8px', marginRight: 4 }}>
                    <i className="ti ti-pencil" style={{ fontSize: 13 }}></i>
                  </button>
                  <button onClick={() => handleDelete(cat.id)} style={{ fontSize: 12, padding: '4px 8px' }}>
                    <i className="ti ti-trash" style={{ fontSize: 13 }}></i>
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
