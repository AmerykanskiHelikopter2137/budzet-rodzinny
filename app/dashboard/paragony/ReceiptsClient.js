'use client';

import { useState, useMemo } from 'react';

function fmt(n) {
  return Math.round(parseFloat(n)).toLocaleString('pl-PL') + ' zł';
}

export default function ReceiptsClient({ initialReceipts }) {
  const [sortField, setSortField] = useState('occurred_on');
  const [sortDir, setSortDir] = useState('desc');
  const [preview, setPreview] = useState(null);

  const sorted = useMemo(() => {
    return [...initialReceipts].sort((a, b) => {
      let av, bv;
      if (sortField === 'amount') { av = parseFloat(a.amount); bv = parseFloat(b.amount); }
      else if (sortField === 'category') { av = a.categories?.name || ''; bv = b.categories?.name || ''; }
      else { av = a.occurred_on; bv = b.occurred_on; }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [initialReceipts, sortField, sortDir]);

  function toggleSort(field) {
    if (sortField === field) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
  }

  return (
    <div className="container" style={{ maxWidth: 900 }}>
      <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: '1rem' }}>Paragony i faktury</h1>
      <p style={{ fontSize: 13, color: '#888780', marginBottom: '1rem' }}>
        Wszystkie zdjęcia wgrane przy dodawaniu wydatku. Kliknij miniaturkę, żeby zobaczyć oryginał.
      </p>

      {sorted.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2rem', color: '#888780' }}>
          Brak zapisanych zdjęć. Dodaj wydatek przez opcję &quot;Zdjęcie&quot;, żeby pojawił się tutaj.
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e3da', textAlign: 'left' }}>
                <th style={{ padding: '10px 12px' }}>Zdjęcie</th>
                <th style={{ padding: '10px 12px', cursor: 'pointer' }} onClick={() => toggleSort('occurred_on')}>
                  Data {sortField === 'occurred_on' && (sortDir === 'asc' ? '↑' : '↓')}
                </th>
                <th style={{ padding: '10px 12px', cursor: 'pointer' }} onClick={() => toggleSort('amount')}>
                  Kwota {sortField === 'amount' && (sortDir === 'asc' ? '↑' : '↓')}
                </th>
                <th style={{ padding: '10px 12px', cursor: 'pointer' }} onClick={() => toggleSort('category')}>
                  Kategoria {sortField === 'category' && (sortDir === 'asc' ? '↑' : '↓')}
                </th>
                <th style={{ padding: '10px 12px' }}>Sprzedawca</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid #f1efe8' }}>
                  <td style={{ padding: 8 }}>
                    {r.imageUrl ? (
                      <img
                        src={r.imageUrl}
                        alt={`Paragon ${r.merchant || ''}`}
                        style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 6, cursor: 'pointer' }}
                        onClick={() => setPreview(r)}
                      />
                    ) : (
                      <div style={{ width: 44, height: 44, background: '#f1efe8', borderRadius: 6 }} />
                    )}
                  </td>
                  <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>{r.occurred_on}</td>
                  <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>{fmt(r.amount)}</td>
                  <td style={{ padding: '10px 12px' }}>{r.categories?.name || '—'}</td>
                  <td style={{ padding: '10px 12px' }}>{r.merchant || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {preview && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 60, padding: 20 }}
          onClick={() => setPreview(null)}
        >
          <div style={{ maxWidth: 480, width: '100%' }}>
            <img src={preview.imageUrl} alt="Podgląd paragonu" style={{ width: '100%', borderRadius: 8 }} />
            <p style={{ color: 'white', textAlign: 'center', marginTop: 12, fontSize: 13 }}>
              {preview.merchant || preview.categories?.name} · {fmt(preview.amount)} · {preview.occurred_on}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
