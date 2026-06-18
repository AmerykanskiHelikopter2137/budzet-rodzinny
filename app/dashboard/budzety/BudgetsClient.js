'use client';

import { useState } from 'react';

function fmt(n) {
  return Math.round(parseFloat(n)).toLocaleString('pl-PL') + ' zł';
}

export default function BudgetsClient({ categories, initialBudgets, isAdmin }) {
  const [budgets, setBudgets] = useState(initialBudgets);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [draftValue, setDraftValue] = useState('');
  const [error, setError] = useState('');

  const budgetByCategoryId = {};
  for (const b of budgets) budgetByCategoryId[b.category_id] = b;

  function startEdit(catId) {
    setEditingCategoryId(catId);
    setDraftValue(budgetByCategoryId[catId]?.monthly_limit || '');
  }

  async function save(catId) {
    setError('');
    const existing = budgetByCategoryId[catId];
    try {
      if (existing) {
        const res = await fetch(`/api/budgets/${existing.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ monthly_limit: parseFloat(draftValue) }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Błąd zapisu');
        setBudgets(budgets.map((b) => (b.id === existing.id ? data.budget : b)));
      } else {
        const res = await fetch('/api/budgets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category_id: catId, monthly_limit: parseFloat(draftValue) }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Błąd zapisu');
        setBudgets([...budgets, data.budget]);
      }
      setEditingCategoryId(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(catId) {
    const existing = budgetByCategoryId[catId];
    if (!existing) return;
    if (!confirm('Usunąć limit budżetu dla tej kategorii?')) return;
    setError('');
    try {
      const res = await fetch(`/api/budgets/${existing.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Błąd usuwania');
      setBudgets(budgets.filter((b) => b.id !== existing.id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 640 }}>
      <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: 4 }}>Budżety</h1>
      <p style={{ fontSize: 13, color: '#888780', marginBottom: '1rem' }}>
        {isAdmin
          ? 'Ustaw miesięczny limit wydatków dla każdej kategorii.'
          : 'Podgląd budżetów ustalonych przez administratora.'}
      </p>

      {error && <p style={{ color: '#a32d2d', fontSize: 13, marginBottom: 12 }}>{error}</p>}

      <div className="card">
        {categories.filter((c) => c.kind !== 'przychod').map((cat) => {
          const budget = budgetByCategoryId[cat.id];
          const editing = editingCategoryId === cat.id;
          return (
            <div key={cat.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1efe8' }}>
              <span style={{ fontSize: 14 }}>{cat.name}</span>
              {editing ? (
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <input
                    type="number"
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    style={{ width: 90 }}
                    autoFocus
                  />
                  <button onClick={() => save(cat.id)} style={{ fontSize: 12 }}>Zapisz</button>
                  <button onClick={() => setEditingCategoryId(null)} style={{ fontSize: 12 }}>Anuluj</button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: budget ? '#2c2c2a' : '#888780' }}>
                    {budget ? fmt(budget.monthly_limit) : 'Brak limitu'}
                  </span>
                  {isAdmin && (
                    <>
                      <button onClick={() => startEdit(cat.id)} style={{ fontSize: 12, padding: '4px 8px' }}>
                        <i className="ti ti-pencil" style={{ fontSize: 13 }}></i>
                      </button>
                      {budget && (
                        <button onClick={() => remove(cat.id)} style={{ fontSize: 12, padding: '4px 8px' }}>
                          <i className="ti ti-trash" style={{ fontSize: 13 }}></i>
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
