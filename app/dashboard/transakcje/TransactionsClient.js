'use client';

import { useState, useMemo } from 'react';

function fmt(n) {
  return Math.round(parseFloat(n)).toLocaleString('pl-PL') + ' zł';
}

const SORT_FIELDS = {
  occurred_on: 'Data',
  amount: 'Kwota',
  category: 'Kategoria',
};

export default function TransactionsClient({ initialTransactions, categories, currentProfile }) {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [sortField, setSortField] = useState('occurred_on');
  const [sortDir, setSortDir] = useState('desc');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [error, setError] = useState('');

  const isAdmin = currentProfile?.role === 'admin';

  const months = useMemo(() => {
    const set = new Set(transactions.map((t) => t.occurred_on.slice(0, 7)));
    return Array.from(set).sort().reverse();
  }, [transactions]);

  const filtered = useMemo(() => {
    let rows = transactions;
    if (filterCategory) rows = rows.filter((t) => t.category_id === filterCategory);
    if (filterType) rows = rows.filter((t) => t.type === filterType);
    if (filterMonth) rows = rows.filter((t) => t.occurred_on.startsWith(filterMonth));

    rows = [...rows].sort((a, b) => {
      let av, bv;
      if (sortField === 'category') {
        av = a.categories?.name || '';
        bv = b.categories?.name || '';
      } else if (sortField === 'amount') {
        av = parseFloat(a.amount);
        bv = parseFloat(b.amount);
      } else {
        av = a.occurred_on;
        bv = b.occurred_on;
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return rows;
  }, [transactions, filterCategory, filterType, filterMonth, sortField, sortDir]);

  function toggleSort(field) {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  }

  function canEdit(tx) {
    return isAdmin || tx.user_id === currentProfile?.id;
  }

  function startEdit(tx) {
    setEditingId(tx.id);
    setEditValues({
      amount: tx.amount,
      occurred_on: tx.occurred_on,
      category_id: tx.category_id,
      merchant: tx.merchant || '',
      type: tx.type,
    });
  }

  async function saveEdit(id) {
    setError('');
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editValues),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Nie udało się zapisać');
      setTransactions(transactions.map((t) => (t.id === id ? { ...t, ...data.transaction, categories: categories.find((c) => c.id === data.transaction.category_id) } : t)));
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Usunąć tę transakcję?')) return;
    setError('');
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Nie udało się usunąć');
      setTransactions(transactions.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 900 }}>
      <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: '1rem' }}>Transakcje</h1>

      <div className="row" style={{ marginBottom: '1rem', flexWrap: 'wrap' }}>
        <select value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} style={{ width: 'auto' }}>
          <option value="">Wszystkie miesiące</option>
          {months.map((m) => (
            <option key={m} value={m}>{new Date(m + '-01').toLocaleDateString('pl-PL', { year: 'numeric', month: 'long' })}</option>
          ))}
        </select>
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} style={{ width: 'auto' }}>
          <option value="">Wszystkie kategorie</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} style={{ width: 'auto' }}>
          <option value="">Wszystkie typy</option>
          <option value="wydatek">Wydatki</option>
          <option value="przychod">Przychody</option>
        </select>
      </div>

      {error && <p style={{ color: '#a32d2d', fontSize: 13, marginBottom: 12 }}>{error}</p>}

      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #e5e3da', textAlign: 'left' }}>
              {Object.entries(SORT_FIELDS).map(([field, label]) => (
                <th key={field} style={{ padding: '10px 12px', cursor: 'pointer', whiteSpace: 'nowrap' }} onClick={() => toggleSort(field)}>
                  {label} {sortField === field && (sortDir === 'asc' ? '↑' : '↓')}
                </th>
              ))}
              <th style={{ padding: '10px 12px' }}>Opis</th>
              <th style={{ padding: '10px 12px' }}>Kto</th>
              <th style={{ padding: '10px 12px' }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((tx) => (
              <tr key={tx.id} style={{ borderBottom: '1px solid #f1efe8' }}>
                {editingId === tx.id ? (
                  <>
                    <td style={{ padding: 8 }}>
                      <input type="date" value={editValues.occurred_on} onChange={(e) => setEditValues({ ...editValues, occurred_on: e.target.value })} style={{ minWidth: 130 }} />
                    </td>
                    <td style={{ padding: 8 }}>
                      <input type="number" step="0.01" value={editValues.amount} onChange={(e) => setEditValues({ ...editValues, amount: e.target.value })} style={{ width: 90 }} />
                    </td>
                    <td style={{ padding: 8 }}>
                      <select value={editValues.category_id || ''} onChange={(e) => setEditValues({ ...editValues, category_id: e.target.value })}>
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: 8 }}>
                      <input type="text" value={editValues.merchant} onChange={(e) => setEditValues({ ...editValues, merchant: e.target.value })} />
                    </td>
                    <td style={{ padding: 8 }}>{tx.profiles?.display_name || '—'}</td>
                    <td style={{ padding: 8, whiteSpace: 'nowrap' }}>
                      <button onClick={() => saveEdit(tx.id)} style={{ fontSize: 12, marginRight: 4 }}>Zapisz</button>
                      <button onClick={() => setEditingId(null)} style={{ fontSize: 12 }}>Anuluj</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>{tx.occurred_on}</td>
                    <td style={{ padding: '10px 12px', fontWeight: 500, color: tx.type === 'przychod' ? '#3B6D11' : '#2c2c2a', whiteSpace: 'nowrap' }}>
                      {tx.type === 'przychod' ? '+' : '-'}{fmt(tx.amount)}
                    </td>
                    <td style={{ padding: '10px 12px' }}>{tx.categories?.name || '—'}</td>
                    <td style={{ padding: '10px 12px' }}>{tx.merchant || tx.description || '—'}</td>
                    <td style={{ padding: '10px 12px', color: '#888780' }}>{tx.profiles?.display_name || '—'}</td>
                    <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                      {canEdit(tx) && (
                        <>
                          <button onClick={() => startEdit(tx)} style={{ fontSize: 12, marginRight: 4, padding: '4px 8px' }}>
                            <i className="ti ti-pencil" style={{ fontSize: 13 }}></i>
                          </button>
                          <button onClick={() => handleDelete(tx.id)} style={{ fontSize: 12, padding: '4px 8px' }}>
                            <i className="ti ti-trash" style={{ fontSize: 13 }}></i>
                          </button>
                        </>
                      )}
                    </td>
                  </>
                )}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} style={{ padding: 20, textAlign: 'center', color: '#888780' }}>Brak transakcji spełniających filtry.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
