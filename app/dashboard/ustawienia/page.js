import Link from 'next/link';
import { getCurrentProfile } from '../../../lib/auth-helpers';

const TILES = [
  { href: '/dashboard/ustawienia/profil', label: 'Profil', desc: 'Twoja nazwa wyświetlana', icon: 'ti-user', adminOnly: false },
  { href: '/dashboard/ustawienia/kategorie', label: 'Kategorie', desc: 'Dodawaj, edytuj, usuwaj kategorie', icon: 'ti-tags', adminOnly: true },
  { href: '/dashboard/ustawienia/rodzina', label: 'Rodzina', desc: 'Kto ma dostęp do aplikacji', icon: 'ti-users', adminOnly: false },
  { href: '/dashboard/ustawienia/powiadomienia', label: 'Powiadomienia', desc: 'Przypomnienia o budżecie (wkrótce)', icon: 'ti-bell', adminOnly: false },
];

export default async function SettingsPage() {
  const profile = await getCurrentProfile();
  const isAdmin = profile?.role === 'admin';

  return (
    <div className="container" style={{ maxWidth: 640 }}>
      <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: '1rem' }}>Ustawienia</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {TILES.filter((t) => !t.adminOnly || isAdmin).map((tile) => (
          <Link key={tile.href} href={tile.href} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, margin: 0, color: '#2c2c2a' }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#EDEBFA', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <i className={`ti ${tile.icon}`} style={{ fontSize: 18, color: '#534AB7' }}></i>
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, fontWeight: 500 }}>{tile.label}</p>
              <p style={{ fontSize: 12, color: '#888780' }}>{tile.desc}</p>
            </div>
            <i className="ti ti-chevron-right" style={{ fontSize: 16, color: '#c4c2b8' }}></i>
          </Link>
        ))}
      </div>
    </div>
  );
}
