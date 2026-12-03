'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';

interface CareerOption {
  id: number;
  name: string;
}

const CARRERAS_FALLBACK: CareerOption[] = [
  { id: 1, name: 'Ingeniería en Sistemas Computacionales' },
  { id: 2, name: 'Ingeniería en Desarrollo de Software' },
  { id: 3, name: 'Ingeniería Electrónica' },
  { id: 4, name: 'Diseño Integral' },
  { id: 5, name: 'Ingeniería Industrial' },
  { id: 6, name: 'Mercadotecnia y Dirección Comercial' },
];

export default function RegistroPage() {
  const router = useRouter();
  const { user, isLoading, register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [careerId, setCareerId] = useState<number>(1);
  const [semester, setSemester] = useState<number>(1);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [careers, setCareers] = useState<CareerOption[]>(CARRERAS_FALLBACK);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace('/perfil');
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    let active = true;

    async function loadCareers() {
      try {
        const res = await fetch('/api/careers');
        if (!active || !res.ok) return;

        const data = await res.json();
        const list: CareerOption[] = Array.isArray(data)
          ? data
          : (data?.data ?? []);

        if (Array.isArray(list) && list.length > 0) {
          setCareers(list);
          setCareerId(Number(list[0].id));
        }
      } catch {
        // Mantiene el catálogo fallback si la API no responde
      }
    }

    void loadCareers();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!fullName.trim()) {
      setErrorMsg('Por favor ingresa tu nombre completo.');
      return;
    }

    if (!email.trim()) {
      setErrorMsg('Por favor ingresa un correo electrónico válido.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Las contraseñas no coinciden.');
      return;
    }

    setSubmitting(true);
    const result = await register({
      email: email.trim(),
      password,
      full_name: fullName.trim(),
      career_id: Number(careerId),
      semester: Number(semester),
    });
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(
        result.error ?? 'No se pudo completar el registro. Intenta nuevamente.'
      );
      return;
    }

    if (result.needsEmailConfirmation) {
      setSuccessMsg(
        'Revisa tu correo electrónico para confirmar tu cuenta antes de iniciar sesión.'
      );
      return;
    }

    router.push('/perfil');
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-8 sm:pt-14 pb-20 flex flex-col gap-6">
      <div>
        <Button href="/" variant="ghost" size="sm" className="-ml-3">
          ← Volver al inicio
        </Button>
      </div>

      <section className="p-7 sm:p-10 bg-[#09064a] rounded-3xl border border-indigo-300/25 shadow-2xl flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <span className="text-indigo-300 text-xs font-semibold uppercase tracking-widest">
            Comunidad Estudiantil • RACOODE
          </span>
          <h1 className="text-3xl sm:text-4xl font-normal font-['Lalezar'] uppercase tracking-wider">
            <span className="text-amber-50">CREAR </span>
            <span className="text-indigo-300">CUENTA</span>
          </h1>
          <p className="text-amber-50/75 text-sm">
            Registra tu perfil académico para postularte a vacantes o publicar
            tus propios proyectos en Sinergy Lab.
          </p>
        </div>

        {successMsg && (
          <div
            role="status"
            className="p-4 rounded-2xl bg-green-500/15 border border-green-400/40 text-green-200 text-sm"
          >
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="reg-fullname"
                className="text-amber-50 text-sm font-semibold"
              >
                Nombre completo *
              </label>
              <input
                id="reg-fullname"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ej. Sofía Ramírez"
                className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="reg-email"
                className="text-amber-50 text-sm font-semibold"
              >
                Correo electrónico *
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre.apellido@iteso.mx"
                className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="sm:col-span-2 flex flex-col gap-2">
              <label
                htmlFor="reg-career"
                className="text-amber-50 text-sm font-semibold"
              >
                Carrera *
              </label>
              <select
                id="reg-career"
                value={careerId}
                onChange={(e) => setCareerId(Number(e.target.value))}
                className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500 transition"
              >
                {careers.map((career) => (
                  <option key={career.id} value={career.id}>
                    {career.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="reg-semester"
                className="text-amber-50 text-sm font-semibold"
              >
                Semestre *
              </label>
              <input
                id="reg-semester"
                type="number"
                min={1}
                max={14}
                required
                value={semester}
                onChange={(e) => setSemester(Number(e.target.value))}
                className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="reg-password"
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
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="reg-confirm-password"
                className="text-amber-50 text-sm font-semibold"
              >
                Confirmar contraseña *
              </label>
              <input
                id="reg-confirm-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repite tu contraseña"
                className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition"
              />
            </div>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="w-full justify-center"
            >
              {submitting ? 'Creando tu cuenta...' : 'Registrarme en Sinergy Lab'}
            </Button>
          </div>
        </form>

        <div className="pt-4 border-t border-indigo-300/15 text-center text-sm text-amber-50/75">
          ¿Ya tienes una cuenta?{' '}
          <Link
            href="/login"
            className="text-indigo-300 hover:text-amber-50 font-semibold underline"
          >
            Inicia sesión aquí
          </Link>
        </div>
      </section>
    </div>
  );
}