'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '../../../components/Button';
import { StatusBadge } from '../../../components/StatusBadge';
import { VacancyCard } from '../../../components/VacancyCard';
import { useAuth } from '../../../context/AuthContext';

interface RealProject {
  id: number;
  title: string;
  description: string;
  objective?: string;
  estimated_duration_months?: number;
  created_by?: string;
  moderation_status?: string;
  project_status?: string | null;
  created_at?: string;
}

interface RealVacancy {
  id: number;
  project_id: number;
  career_id?: number | null;
  title: string;
  description: string;
  positions_total: number;
  hours_per_week: number;
  collaboration_type: string;
  is_urgent: boolean;
  status: string;
}

interface CareerOption {
  id: number;
  name: string;
}

function DetalleProyectoContent() {
  const params = useParams();
  const id = String(params?.id ?? '');
  const { user, accessToken } = useAuth();
  const userId = user?.id;
  const userName = user?.full_name;

  const [proyecto, setProyecto] = useState<RealProject | null>(null);
  const [vacantes, setVacantes] = useState<RealVacancy[]>([]);
  const [carreras, setCarreras] = useState<CareerOption[]>([]);
  const [liderNombre, setLiderNombre] = useState<string>('Líder de Proyecto');
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Estado del formulario para agregar vacante (solo líder aprobado)
  const [mostrarFormVacante, setMostrarFormVacante] = useState(false);
  const [vacTitle, setVacTitle] = useState('');
  const [vacCareerId, setVacCareerId] = useState('');
  const [vacPositions, setVacPositions] = useState('1');
  const [vacHoras, setVacHoras] = useState('6');
  const [vacCollabType, setVacCollabType] = useState<'volunteer' | 'paid'>('volunteer');
  const [vacIsUrgent, setVacIsUrgent] = useState(false);
  const [vacDescripcion, setVacDescripcion] = useState('');
  const [creandoVacante, setCreandoVacante] = useState(false);
  const [vacError, setVacError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function loadTodo() {
      await Promise.resolve();
      if (!active) return;

      try {
        setLoading(true);
        setNotFound(false);

        const [projRes, vacRes, carRes] = await Promise.all([
          fetch(`/api/projects?id=${id}`),
          fetch(`/api/vacancies?projectId=${id}`),
          fetch('/api/careers').catch(() => null),
        ]);

        if (!active) return;

        if (!projRes.ok) {
          setNotFound(true);
          return;
        }

        const projData: RealProject = await projRes.json();
        if (!active) return;
        setProyecto(projData);

        if (vacRes.ok) {
          const vacData = await vacRes.json();
          if (active) setVacantes(Array.isArray(vacData) ? vacData : []);
        }

        if (carRes && carRes.ok) {
          const carData = await carRes.json();
          if (active) setCarreras(Array.isArray(carData) ? carData : []);
        }

        if (projData.created_by) {
          if (userId === projData.created_by && userName) {
            setLiderNombre(userName);
          } else {
            const profRes = await fetch(`/api/profiles?id=${projData.created_by}`);
            if (active && profRes.ok) {
              const profData = await profRes.json();
              if (profData?.full_name) setLiderNombre(profData.full_name);
            }
          }
        }
      } catch (err) {
        console.error('Error cargando detalle del proyecto:', err);
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadTodo();
    return () => {
      active = false;
    };
  }, [id, userId, userName, reloadKey]);

  const handleCrearVacante = async (e: React.FormEvent) => {
    e.preventDefault();
    setVacError(null);

    if (!vacTitle.trim() || !vacDescripcion.trim()) {
      setVacError('Completa el título y la descripción de la vacante.');
      return;
    }

    if (!proyecto?.id || !accessToken) {
      setVacError('No se pudo validar tu sesión para publicar la vacante.');
      return;
    }

    setCreandoVacante(true);
    try {
      const res = await fetch('/api/vacancies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          projectId: proyecto.id,
          ...(vacCareerId ? { careerId: Number(vacCareerId) } : {}),
          title: vacTitle.trim(),
          description: vacDescripcion.trim(),
          positionsTotal: Number(vacPositions) || 1,
          hoursPerWeek: Number(vacHoras) || 6,
          collaborationType: vacCollabType,
          isUrgent: vacIsUrgent,
          status: 'open',
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.message || 'Error al crear la vacante.');
      }

      setVacTitle('');
      setVacCareerId('');
      setVacPositions('1');
      setVacHoras('6');
      setVacCollabType('volunteer');
      setVacIsUrgent(false);
      setVacDescripcion('');
      setMostrarFormVacante(false);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setVacError(
        err instanceof Error ? err.message : 'No se pudo publicar la vacante.'
      );
    } finally {
      setCreandoVacante(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 text-amber-50/70 text-sm">
        Cargando detalles del proyecto...
      </div>
    );
  }

  if (notFound || !proyecto) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-16 text-center flex flex-col items-center gap-4">
        <h1 className="text-3xl font-['Lalezar'] uppercase text-amber-50">
          Proyecto no encontrado
        </h1>
        <Button href="/proyectos" variant="primary" size="sm">
          Volver a Proyectos
        </Button>
      </div>
    );
  }

  const esLider = Boolean(user?.id && proyecto.created_by === user.id);
  const estaAprobado =
    (proyecto.moderation_status || '').toLowerCase() === 'approved';
  const puedePublicarVacantes = esLider && estaAprobado;

  const estadoBadge = (
    proyecto.project_status ||
    (estaAprobado ? 'RECLUTANDO' : proyecto.moderation_status || 'PENDIENTE')
  ).toUpperCase();

  const fechaInicio = proyecto.created_at
    ? new Date(proyecto.created_at).toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Reciente';

  const objetivosLista = proyecto.objective
    ? proyecto.objective.split('\n').filter(Boolean)
    : ['Definir alcances y entregables iniciales con el equipo.'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16 sm:pb-20 flex flex-col gap-10">
      <div>
        <Button href="/mis-proyectos" variant="ghost" size="sm" className="-ml-3">
          ← Volver a Mis Proyectos
        </Button>
      </div>

      {/* ENCABEZADO DEL PROYECTO */}
      <section className="p-6 sm:p-10 bg-[#09064a] rounded-3xl border border-indigo-300/25 flex flex-col gap-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <StatusBadge status={estadoBadge} />
            <span className="text-amber-50/60 text-xs">
              Creado el {fechaInicio}
            </span>
          </div>
          <span className="text-indigo-300 text-xs font-semibold uppercase tracking-wide">
            {vacantes.length} vacantes disponibles
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <h1 className="text-3xl sm:text-5xl font-normal font-['Lalezar'] uppercase leading-[1.08] tracking-wider text-amber-50">
            {proyecto.title}
          </h1>
          <p className="text-amber-50/80 text-sm sm:text-base leading-relaxed max-w-4xl">
            {proyecto.description}
          </p>
        </div>

        {proyecto.estimated_duration_months && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3.5 py-1 bg-[#130e66] rounded-full text-indigo-300 text-xs font-medium">
              Duración estimada: {proyecto.estimated_duration_months} meses
            </span>
          </div>
        )}
      </section>

      {/* OBJETIVOS Y EQUIPO */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 sm:p-8 bg-[#09064a] rounded-2xl border border-indigo-300/25 flex flex-col gap-4">
          <h2 className="text-amber-50 text-xl font-bold font-['Jost']">
            Objetivos y Entregables
          </h2>
          <ul className="flex flex-col gap-3">
            {objetivosLista.map((obj, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-amber-50/80 text-sm sm:text-base"
              >
                <span className="mt-1.5 w-2 h-2 rounded-full bg-purple-500 shrink-0" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-6 sm:p-8 bg-[#09064a] rounded-2xl border border-indigo-300/25 flex flex-col gap-4">
          <h2 className="text-amber-50 text-xl font-bold font-['Jost']">
            Equipo Actual
          </h2>
          <div className="flex flex-col gap-3">
            <div className="p-3.5 bg-[#130e66]/70 rounded-xl border border-indigo-300/15 flex flex-col">
              <span className="text-amber-50 text-sm font-semibold">
                {liderNombre}
              </span>
              <span className="text-indigo-300 text-xs">Líder de Proyecto</span>
            </div>
          </div>
        </div>
      </section>

      {/* VACANTES DEL PROYECTO */}
      <section className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h2 className="text-2xl sm:text-3xl font-['Lalezar'] uppercase tracking-wider">
            <span className="text-amber-50">VACANTES EN ESTE </span>
            <span className="text-indigo-300">PROYECTO</span>
          </h2>

          {puedePublicarVacantes && (
            <Button
              onClick={() => setMostrarFormVacante((prev) => !prev)}
              variant="primary"
              size="sm"
            >
              {mostrarFormVacante ? 'Cancelar' : '+ Publicar Vacante'}
            </Button>
          )}
        </div>

        {/* FORMULARIO PARA AGREGAR VACANTE (SOLO LÍDER APROBADO) */}
        {mostrarFormVacante && puedePublicarVacantes && (
          <form
            onSubmit={handleCrearVacante}
            className="p-6 bg-[#09064a] rounded-2xl border border-purple-500/45 flex flex-col gap-4 shadow-lg"
          >
            <h3 className="text-amber-50 text-lg font-bold font-['Jost']">
              Nueva Vacante para {proyecto.title}
            </h3>

            {vacError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs">
                {vacError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="vac-title"
                  className="text-amber-50 text-xs font-semibold"
                >
                  Título de la Vacante *
                </label>
                <input
                  id="vac-title"
                  type="text"
                  required
                  value={vacTitle}
                  onChange={(e) => setVacTitle(e.target.value)}
                  placeholder="Ej. Desarrollador Frontend React"
                  className="px-3.5 py-2.5 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500"
                />
              </div>

              {carreras.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="vac-career"
                    className="text-amber-50 text-xs font-semibold"
                  >
                    Carrera sugerida (opcional)
                  </label>
                  <select
                    id="vac-career"
                    value={vacCareerId}
                    onChange={(e) => setVacCareerId(e.target.value)}
                    className="px-3.5 py-2.5 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500"
                  >
                    <option value="">Cualquier carrera</option>
                    {carreras.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="vac-positions"
                  className="text-amber-50 text-xs font-semibold"
                >
                  Lugares disponibles *
                </label>
                <input
                  id="vac-positions"
                  type="number"
                  min={1}
                  max={20}
                  required
                  value={vacPositions}
                  onChange={(e) => setVacPositions(e.target.value)}
                  className="px-3.5 py-2.5 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="vac-hours"
                  className="text-amber-50 text-xs font-semibold"
                >
                  Horas por semana *
                </label>
                <input
                  id="vac-hours"
                  type="number"
                  min={1}
                  max={40}
                  required
                  value={vacHoras}
                  onChange={(e) => setVacHoras(e.target.value)}
                  className="px-3.5 py-2.5 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="vac-collab"
                  className="text-amber-50 text-xs font-semibold"
                >
                  Tipo de colaboración *
                </label>
                <select
                  id="vac-collab"
                  value={vacCollabType}
                  onChange={(e) =>
                    setVacCollabType(e.target.value as 'volunteer' | 'paid')
                  }
                  className="px-3.5 py-2.5 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500"
                >
                  <option value="volunteer">Voluntariado / Portafolio</option>
                  <option value="paid">Remunerado / Beca</option>
                </select>
              </div>

              <div className="flex items-center gap-2.5 pt-5">
                <input
                  id="vac-urgent"
                  type="checkbox"
                  checked={vacIsUrgent}
                  onChange={(e) => setVacIsUrgent(e.target.checked)}
                  className="w-4 h-4 accent-purple-500"
                />
                <label
                  htmlFor="vac-urgent"
                  className="text-amber-50 text-xs font-semibold cursor-pointer"
                >
                  Marcar como vacante urgente
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="vac-desc"
                className="text-amber-50 text-xs font-semibold"
              >
                Descripción y requisitos *
              </label>
              <textarea
                id="vac-desc"
                required
                rows={3}
                value={vacDescripcion}
                onChange={(e) => setVacDescripcion(e.target.value)}
                placeholder="Describe las responsabilidades, tecnologías y entregables esperados..."
                className="px-3.5 py-2.5 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500 resize-none"
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setMostrarFormVacante(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={creandoVacante}
              >
                {creandoVacante ? 'Publicando...' : 'Publicar Vacante'}
              </Button>
            </div>
          </form>
        )}

        {vacantes.length === 0 ? (
          <div className="p-8 bg-[#09064a] rounded-2xl border border-indigo-300/20 text-center text-amber-50/70 text-sm">
            Este proyecto aún no tiene vacantes publicadas.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vacantes.map((vac) => {
              const carreraObj = carreras.find((c) => c.id === vac.career_id);
              return (
                <VacancyCard
                  key={vac.id}
                  id={vac.id}
                  rol={vac.title}
                  proyecto={proyecto.title}
                  area={carreraObj?.name || 'Colaboración'}
                  modalidad={
                    vac.collaboration_type === 'paid'
                      ? 'Remunerado • Campus ITESO'
                      : 'Voluntariado • Campus ITESO'
                  }
                  dedicacion={`${vac.hours_per_week} hrs / semana`}
                  requisitos={[
                    `${vac.positions_total} ${
                      vac.positions_total === 1 ? 'lugar' : 'lugares'
                    }`,
                    ...(vac.is_urgent ? ['Urgente'] : []),
                  ]}
                  estado={(vac.status || 'ABIERTA').toUpperCase()}
                  lider={liderNombre}
                  descripcion={vac.description}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function DetalleProyectoPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 text-amber-50/70 text-sm">
          Cargando proyecto...
        </div>
      }
    >
      <DetalleProyectoContent />
    </Suspense>
  );
}