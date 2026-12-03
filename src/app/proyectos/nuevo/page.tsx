'use client';

import React, { useState } from 'react';
import { Button } from '../../../components/Button';
import { useAuth } from '../../../context/AuthContext';

export default function NuevoProyectoPage() {
  const { user, accessToken } = useAuth();
  const [titulo, setTitulo] = useState('');
  const [duracionMeses, setDuracionMeses] = useState('6');
  const [descripcion, setDescripcion] = useState('');
  const [objetivos, setObjetivos] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!titulo.trim() || !descripcion.trim() || !objetivos.trim()) {
      setErrorMsg('Completa el título, la descripción y los objetivos del proyecto.');
      return;
    }

    if (!user?.id || !accessToken) {
      setErrorMsg('Debes iniciar sesión para proponer un proyecto.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          title: titulo.trim(),
          description: descripcion.trim(),
          objective: objetivos.trim(),
          estimated_duration_months: Number(duracionMeses) || 6,
          created_by: user.id,
          moderation_status: 'pending',
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.message || 'No se pudo guardar el proyecto.');
      }

      window.dispatchEvent(new Event('notifications-updated'));
      setEnviado(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error al enviar la propuesta.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (enviado) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-16 pb-24">
        <div className="p-8 sm:p-10 bg-[#09064a] rounded-3xl border border-purple-500/40 text-center flex flex-col items-center gap-5 shadow-xl">
          <span className="px-4 py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-300/25 rounded-full text-xs font-semibold uppercase tracking-wider">
            Propuesta Enviada
          </span>
          <h1 className="text-3xl sm:text-4xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
            ¡Tu proyecto está en revisión!
          </h1>
          <p className="text-amber-50/80 text-sm sm:text-base leading-relaxed max-w-md">
            Recibimos tu propuesta <strong className="text-amber-50">{titulo}</strong>. El equipo administrador de RACOODE la revisará pronto y recibirás una notificación.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2 w-full sm:w-auto">
            <Button href="/mis-proyectos" variant="primary">
              Ir a Mis Proyectos
            </Button>
            <Button
              onClick={() => {
                setTitulo('');
                setDescripcion('');
                setObjetivos('');
                setDuracionMeses('6');
                setEnviado(false);
              }}
              variant="secondary"
            >
              Enviar otra propuesta
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16 sm:pb-20 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Button href="/proyectos" variant="ghost" size="sm" className="w-fit -ml-3">
          ← Volver a Proyectos
        </Button>
        <h1 className="text-4xl sm:text-5xl font-normal font-['Lalezar'] uppercase leading-[1.05] tracking-wider">
          <span className="text-amber-50">PROPONER </span>
          <span className="text-indigo-300">PROYECTO</span>
        </h1>
        <p className="text-amber-50/75 text-sm sm:text-base">
          Comparte tu idea con la comunidad del ITESO. Una vez aprobada, podrás publicar vacantes y armar tu equipo.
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

      <form
        onSubmit={handleSubmit}
        className="p-6 sm:p-8 bg-[#09064a] rounded-3xl border border-indigo-300/25 flex flex-col gap-6 shadow-lg"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="sm:col-span-2 flex flex-col gap-2">
            <label htmlFor="project-title" className="text-amber-50 text-sm font-semibold">
              Nombre del Proyecto *
            </label>
            <input
              id="project-title"
              type="text"
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. BioCampus: Monitor Sensorial de Microclimas"
              className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="project-duration" className="text-amber-50 text-sm font-semibold">
              Duración Estimada (meses) *
            </label>
            <input
              id="project-duration"
              type="number"
              min={1}
              max={36}
              required
              value={duracionMeses}
              onChange={(e) => setDuracionMeses(e.target.value)}
              className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500 transition"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="project-description" className="text-amber-50 text-sm font-semibold">
            Descripción General *
          </label>
          <textarea
            id="project-description"
            required
            rows={4}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Explica qué problema resuelve tu proyecto y cuál es su impacto en el campus..."
            className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition resize-none"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="project-objectives" className="text-amber-50 text-sm font-semibold">
            Objetivos y Entregables *
          </label>
          <textarea
            id="project-objectives"
            required
            rows={3}
            value={objetivos}
            onChange={(e) => setObjetivos(e.target.value)}
            placeholder="Ej. Prototipo funcional en 6 meses, dashboard web y documentación técnica."
            className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition resize-none"
          />
        </div>

        <div className="pt-2 flex flex-col sm:flex-row justify-end gap-3">
          <Button href="/proyectos" variant="secondary">
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Enviando propuesta...' : 'Enviar Propuesta'}
          </Button>
        </div>
      </form>
    </div>
  );
}