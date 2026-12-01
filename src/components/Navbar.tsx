'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { Button } from './Button';

export function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const navLinks = [
    { href: '/', label: 'Inicio', visible: true },
    { href: '/proyectos', label: 'Proyectos', visible: true },
    { href: '/vacantes', label: 'Vacantes', visible: true },
    { href: '/mis-proyectos', label: 'Mis Proyectos', visible: Boolean(user) },
    { href: '/admin', label: 'Admin', visible: user?.role === 'admin' },
  ].filter((link) => link.visible);

  return (
    <header className="sticky top-0 z-50 bg-[#050236]/90 backdrop-blur-md border-b border-indigo-300/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link
          href="/"
          className="text-2xl sm:text-3xl font-['Lalezar'] uppercase tracking-wider shrink-0"
        >
          <span className="text-amber-50">SYNERGY </span>
          <span className="text-indigo-300">LAB</span>
        </Link>

        {/* Enlaces principales */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition whitespace-nowrap ${
                link.href === '/admin'
                  ? 'text-purple-300 hover:text-amber-50 font-semibold'
                  : 'text-amber-50/80 hover:text-indigo-300'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Acciones derechas según sesión */}
        {user ? (
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Button
              href="/proyectos/nuevo"
              variant="primary"
              size="sm"
              className="hidden sm:inline-flex"
            >
              + Proponer
            </Button>

            {/* Campanita -> /notificaciones */}
            <Link
              href="/notificaciones"
              aria-label="Notificaciones"
              title="Notificaciones"
              className="relative w-10 h-10 rounded-full bg-[#09064a] hover:bg-[#130e66] border border-indigo-300/25 flex items-center justify-center text-amber-50/85 hover:text-indigo-300 transition"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
              >
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </svg>
              <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-purple-500 ring-2 ring-[#09064a]" />
            </Link>

            {/* Perfil con Blob-Avatar -> /perfil */}
            <Link
              href="/perfil"
              aria-label="Mi Perfil"
              title={`${user.full_name} (${user.role})`}
              className="w-10 h-10 rounded-full bg-[#130e66] border-2 border-indigo-300/40 hover:border-purple-400 overflow-hidden flex items-center justify-center transition shadow-md"
            >
              <svg
                viewBox="0 0 100 100"
                className="w-full h-full"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id="navBlobGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#9333ea" />
                    <stop offset="55%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </linearGradient>
                </defs>
                <rect width="100" height="100" fill="#09064a" />
                <path
                  d="M74.5,62.3C68.2,74.8,52.4,82.1,38.6,78.4C24.8,74.7,13,60,15.3,45.6C17.6,31.2,34,17.1,49.4,18.2C64.8,19.3,79.2,35.6,80.1,49.3C80.5,54.2,77.7,56.1,74.5,62.3Z"
                  fill="url(#navBlobGrad)"
                />
                <circle cx="42" cy="46" r="3.5" fill="#fffbeb" />
                <circle cx="58" cy="46" r="3.5" fill="#fffbeb" />
                <path
                  d="M44 56 Q50 61 56 56"
                  stroke="#fffbeb"
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </Link>

            {/* Cerrar sesión */}
            <button
              onClick={handleLogout}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="w-10 h-10 rounded-full bg-[#09064a] hover:bg-rose-600/30 border border-indigo-300/25 hover:border-rose-400/50 flex items-center justify-center text-amber-50/75 hover:text-rose-200 transition cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Button href="/login" variant="secondary" size="sm">
              Iniciar Sesión
            </Button>
            <Button href="/registro" variant="primary" size="sm">
              Crear Cuenta
            </Button>
          </div>
        )}
      </div>

      {/* Menú móvil */}
      <nav className="md:hidden flex items-center gap-4 overflow-x-auto no-scrollbar px-4 pb-3 border-t border-indigo-300/10 pt-2">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="text-xs font-medium text-amber-50/80 hover:text-indigo-300 transition whitespace-nowrap shrink-0"
          >
            {link.label}
          </Link>
        ))}
        {user && (
          <Link
            href="/proyectos/nuevo"
            className="text-xs font-semibold text-purple-300 whitespace-nowrap shrink-0"
          >
            + Proponer
          </Link>
        )}
      </nav>
    </header>
  );
}