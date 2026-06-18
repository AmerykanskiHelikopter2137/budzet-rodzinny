'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getSupabaseBrowser } from '../lib/supabase-browser';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: 'ti-layout-dashboard' },
  { href: '/dashboard/transakcje', label: 'Transakcje', icon: 'ti-list' },
  { href: '/dashboard/paragony', label: 'Paragony i faktury', icon: 'ti-receipt' },
  { href: '/dashboard/budzety', label: 'Budżety', icon: 'ti-target' },
  { href: '/dashboard/ustawienia', label: 'Ustawienia', icon: 'ti-settings' },
];

export default function Sidebar({ profile }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = getSupabaseBrowser();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <>
      {/* Mobile top bar */}
      <div className="mobile-topbar">
        <button onClick={() => setOpen(true)} aria-label="Otwórz menu" className="icon-btn">
          <i className="ti ti-menu-2" style={{ fontSize: 20 }}></i>
        </button>
        <span style={{ fontWeight: 500, fontSize: 15 }}>Budżet rodzinny</span>
        <div style={{ width: 36 }} />
      </div>

      {/* Overlay on mobile when open */}
      {open && <div className="sidebar-overlay" onClick={() => setOpen(false)} />}

      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <span style={{ fontWeight: 600, fontSize: 16 }}>Budżet rodzinny</span>
          <button onClick={() => setOpen(false)} className="icon-btn mobile-only" aria-label="Zamknij menu">
            <i className="ti ti-x" style={{ fontSize: 18 }}></i>
          </button>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`nav-item ${active ? 'nav-item-active' : ''}`}
              >
                <i className={`ti ${item.icon}`} style={{ fontSize: 17 }}></i>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', paddingTop: '1.5rem' }}>
          <div className="card" style={{ margin: 0, marginBottom: 8, padding: '10px 12px' }}>
            <p style={{ fontSize: 13, fontWeight: 500 }}>{profile?.display_name || 'Użytkownik'}</p>
            <p style={{ fontSize: 11, color: '#888780' }}>
              {profile?.role === 'admin' ? 'Administrator' : 'Członek rodziny'}
            </p>
          </div>
          <button onClick={handleLogout} style={{ width: '100%', fontSize: 13 }}>
            <i className="ti ti-logout" style={{ marginRight: 6 }}></i>Wyloguj
          </button>
        </div>
      </aside>

      <style jsx>{`
        .mobile-topbar {
          display: none;
        }
        .sidebar {
          width: 220px;
          flex-shrink: 0;
          background: white;
          border-right: 1px solid #e5e3da;
          padding: 1.25rem 1rem;
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 0;
          height: 100vh;
        }
        .nav-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 10px;
          border-radius: 8px;
          color: #2c2c2a;
          font-size: 14px;
        }
        .nav-item:hover {
          background: #f1efe8;
        }
        .nav-item-active {
          background: #EDEBFA;
          color: #534AB7;
          font-weight: 500;
        }
        .icon-btn {
          border: none;
          background: none;
          padding: 6px;
          display: flex;
          align-items: center;
        }
        .sidebar-overlay {
          display: none;
        }
        .mobile-only {
          display: none;
        }

        @media (max-width: 768px) {
          .mobile-topbar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px 16px;
            background: white;
            border-bottom: 1px solid #e5e3da;
            position: sticky;
            top: 0;
            z-index: 30;
          }
          .sidebar {
            position: fixed;
            left: -260px;
            top: 0;
            height: 100vh;
            width: 240px;
            z-index: 40;
            transition: left 0.2s ease;
          }
          .sidebar-open {
            left: 0;
          }
          .sidebar-overlay {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.35);
            z-index: 35;
          }
          .mobile-only {
            display: flex;
          }
        }
      `}</style>
    </>
  );
}
