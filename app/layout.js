import './globals.css';

export const metadata = {
  title: 'Budżet rodzinny',
  description: 'Prywatna aplikacja do śledzenia finansów rodzinnych',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/tabler-icons/2.47.0/iconfont/tabler-icons.min.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
