import { cookies } from 'next/headers';
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import Link from 'next/link';

export default async function FamilySettingsPage() {
  const supabase = createServerComponentClient({ cookies });
  const { data: profiles } = await supabase.from('profiles').select('*').order('created_at');

  return (
    <div className="container" style={{ maxWidth: 540 }}>
      <Link href="/dashboard/ustawienia" style={{ fontSize: 13, marginBottom: 12, display: 'inline-block' }}>← Ustawienia</Link>
      <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: 4 }}>Rodzina</h1>
      <p style={{ fontSize: 13, color: '#888780', marginBottom: '1rem' }}>
        Osoby z dostępem do tej aplikacji. Nowe konta i zmiany ról ustawia administrator w panelu Supabase
        (Authentication → Users, tabela <code>profiles</code>).
      </p>

      <div className="card">
        {(profiles || []).map((p) => (
          <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1efe8' }}>
            <span style={{ fontSize: 14 }}>{p.display_name}</span>
            <span
              style={{
                fontSize: 11,
                padding: '3px 8px',
                borderRadius: 999,
                background: p.role === 'admin' ? '#EDEBFA' : '#f1efe8',
                color: p.role === 'admin' ? '#534AB7' : '#5f5e5a',
              }}
            >
              {p.role === 'admin' ? 'Administrator' : 'Członek'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
