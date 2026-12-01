import type { Metadata } from 'next';
import Link from 'next/link';
import { Jost, Lalezar } from 'next/font/google';
import { AuthProvider } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import './globals.css';

const jost = Jost({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jost',
});

const lalezar = Lalezar({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-lalezar',
});

export const metadata: Metadata = {
  title: 'Synergy Lab | ITESO - RACOODE',
  description:
    'Plataforma de colaboración estudiantil para proyectos interdisciplinarios y vacantes en el ITESO.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${jost.variable} ${lalezar.variable}`}>
      <body className="bg-[#050236] text-amber-50 min-h-screen flex flex-col font-['Jost'] antialiased">
        <AuthProvider>
          <Navbar />

          <main className="flex-1">{children}</main>

          <footer className="border-t border-indigo-300/20 bg-[#09064a]/60 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-amber-50/60">
              <p>© 2026 Synergy Lab • ITESO RACOODE</p>
              <div className="flex items-center gap-4">
                <Link href="/proyectos" className="hover:text-indigo-300 transition">
                  Proyectos
                </Link>
                <Link href="/vacantes" className="hover:text-indigo-300 transition">
                  Vacantes
                </Link>
                <Link href="/mis-proyectos" className="hover:text-indigo-300 transition">
                  Mis Proyectos
                </Link>
              </div>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}