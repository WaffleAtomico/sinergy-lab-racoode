'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { user, isLoading, login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(user.role === 'admin' ? '/admin' : '/perfil');
    }
  }, [isLoading, user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Ingresa tu correo electrónico y contraseña.');
      return;
    }

    setSubmitting(true);
    const result = await login(email.trim(), password);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(
        result.error ?? 'No se pudo iniciar sesión. Verifica tus credenciales.'
      );
      return;
    }

    router.push(result.role === 'admin' ? '/admin' : '/perfil');
  }

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-20 flex flex-col gap-6">
      <div>
        <Button href="/" variant="ghost" size="sm" className="-ml-3">
          ← Volver al inicio
        </Button>
      </div>

      <section className="p-7 sm:p-10 bg-[#09064a] rounded-3xl border border-indigo-300/25 shadow-2xl flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <span className="text-indigo-300 text-xs font-semibold uppercase tracking-widest">
            Acceso a Sinergy Lab
          </span>
          <h1 className="text-3xl sm:text-4xl font-normal font-['Lalezar'] uppercase tracking-wider">
            <span className="text-amber-50">INICIAR </span>
            <span className="text-indigo-300">SESIÓN</span>
          </h1>
          <p className="text-amber-50/75 text-sm">
            Ingresa con tu cuenta para gestionar tus proyectos, postulaciones y
            perfil académico.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-sm"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="login-email"
              className="text-amber-50 text-sm font-semibold"
            >
              Correo electrónico *
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre.apellido@iteso.mx"
              className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="text-amber-50 text-sm font-semibold"
              >
                Contraseña *
              </label>
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-xs text-indigo-300 hover:text-amber-50 font-medium cursor-pointer"
              >
                {showPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition"
            />
          </div>

          <div className="pt-2 flex flex-col gap-3">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="w-full justify-center"
            >
              {submitting ? 'Verificando acceso...' : 'Entrar a Sinergy Lab'}
            </Button>
          </div>
        </form>

        <div className="pt-4 border-t border-indigo-300/15 text-center text-sm text-amber-50/75">
          ¿Aún no tienes cuenta?{' '}
          <Link
            href="/registro"
            className="text-indigo-300 hover:text-amber-50 font-semibold underline"
          >
            Crea tu cuenta aquí
          </Link>
        </div>
      </section>
    </div>
  );
}