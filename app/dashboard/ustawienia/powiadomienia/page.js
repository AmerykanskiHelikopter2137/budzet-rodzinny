import Link from 'next/link';

export default function NotificationsSettingsPage() {
  return (
    <div className="container" style={{ maxWidth: 540 }}>
      <Link href="/dashboard/ustawienia" style={{ fontSize: 13, marginBottom: 12, display: 'inline-block' }}>← Ustawienia</Link>
      <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: 4 }}>Powiadomienia</h1>
      <div className="card" style={{ textAlign: 'center', padding: '2rem', color: '#888780' }}>
        <i className="ti ti-bell-off" style={{ fontSize: 28, marginBottom: 8, display: 'block' }}></i>
        <p style={{ fontSize: 13 }}>
          Tej funkcji jeszcze nie ma. Jeśli chcesz np. przypomnienia o przekroczeniu budżetu albo
          cotygodniowe podsumowanie na e-mail, daj znać — można to dopisać do istniejącego fundamentu.
        </p>
      </div>
    </div>
  );
}
