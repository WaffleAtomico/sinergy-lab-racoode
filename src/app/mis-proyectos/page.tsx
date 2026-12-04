'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { ProjectCard } from '../../components/ProjectCard';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';

type TabKey = 'liderando' | 'colaborando' | 'propuestas';

interface RawProject {
  id: number;
  title: string;
  description: string;
  objective?: string;
  estimated_duration_months?: number;
  created_by?: string;
  moderation_status?: string;
  project_status?: string | null;
  rejection_reason?: string | null;
  created_at?: string;
}

export default function MisProyectosPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [tabActiva, setTabActiva] = useState<TabKey>('propuestas');
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<RawProject[]>([]);
  const [memberProjectIds, setMemberProjectIds] = useState<number[]>([]);

  useEffect(() => {
    if (authLoading) return;
    let active = true;

    async function loadData() {
      await Promise.resolve();
      if (!active) return;

      if (!user?.id) {
        setLoading(false);
        return;
      }

      const userId = user.id;

      try {
        setLoading(true);
        const [projRes, memRes] = await Promise.all([
          fetch('/api/projects?limit=100'),
          fetch(`/api/project-members?profileId=${userId}`),
        ]);

        if (!active) return;

        if (projRes.ok) {
          const projData = await projRes.json();
          setProjects(Array.isArray(projData) ? projData : []);
        }

        if (memRes.ok) {
          const memData = await memRes.json();
          if (Array.isArray(memData)) {
            setMemberProjectIds(
              memData
                .filter((m) => !m.left_at)
                .map((m) => Number(m.project_id))
            );
          }
        }
      } catch (err) {
        console.error('Error cargando mis proyectos:', err);
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadData();
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  const misPropuestas = projects.filter((p) => p.created_by === user?.id);

  const liderando = misPropuestas.filter(
    (p) => (p.moderation_status || '').toLowerCase() === 'approved'
  );

  const colaborando = projects.filter(
    (p) =>
      p.created_by !== user?.id && memberProjectIds.includes(Number(p.id))
  );

  const mapBadgeStatus = (modStatus?: string) => {
    const st = (modStatus || 'pending').toLowerCase();
    if (st === 'approved' || st === 'aprobado') return 'APROBADO';
    if (st === 'rejected' || st === 'rechazado') return 'RECHAZADO';
    return 'PENDIENTE';
  };

  const formatearFecha = (fechaIso?: string) => {
    if (!fechaIso) return 'Reciente';
    const d = new Date(fechaIso);
    if (Number.isNaN(d.getTime())) return 'Reciente';
    return d.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16 sm:pb-20 flex flex-col gap-8 sm:gap-10">
      {/* ENCABEZADO */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-normal font-['Lalezar'] uppercase leading-[1.05] tracking-wider">
            <span className="text-amber-50">MIS </span>
            <span className="text-indigo-300">PROYECTOS</span>
          </h1>
          <p className="text-amber-50/75 text-sm sm:text-base">
            Administra los proyectos que lideras, tus colaboraciones activas y el estado de tus propuestas.
          </p>
        </div>

        <Button href="/proyectos/nuevo" variant="primary" size="md">
          + Proponer Proyecto
        </Button>
      </div>

      {/* PESTAÑAS */}
      <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
        <Button
          onClick={() => setTabActiva('liderando')}
          variant={tabActiva === 'liderando' ? 'primary' : 'secondary'}
          size="sm"
          className="shrink-0"
        >
          Liderando ({liderando.length})
        </Button>
        <Button
          onClick={() => setTabActiva('colaborando')}
          variant={tabActiva === 'colaborando' ? 'primary' : 'secondary'}
          size="sm"
          className="shrink-0"
        >
          Colaborando ({colaborando.length})
        </Button>
        <Button
          onClick={() => setTabActiva('propuestas')}
          variant={tabActiva === 'propuestas' ? 'primary' : 'secondary'}
          size="sm"
          className="shrink-0"
        >
          Mis Propuestas ({misPropuestas.length})
        </Button>
      </div>

      {/* CONTENIDO DE PESTAÑAS */}
      {loading ? (
        <div className="p-10 bg-[#09064a] rounded-2xl border border-indigo-300/20 text-center text-amber-50/70 text-sm">
          Cargando tus proyectos...
        </div>
      ) : (
        <>
          {tabActiva === 'liderando' &&
            (liderando.length === 0 ? (
              <div className="p-10 bg-[#09064a] rounded-2xl border border-indigo-300/20 text-center text-amber-50/70 text-sm">
                Aún no tienes proyectos activos aprobados como líder.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {liderando.map((proyecto) => (
                  <ProjectCard
                    key={proyecto.id}
                    id={proyecto.id}
                    estado={(proyecto.project_status || 'RECLUTANDO').toUpperCase()}
                    titulo={proyecto.title}
                    descripcion={proyecto.description}
                    tags={
                      proyecto.estimated_duration_months
                        ? [`${proyecto.estimated_duration_months} meses`]
                        : []
                    }
                    vacantes={0}
                    lider={`Tú (${user?.full_name || 'Líder'})`}
                  />
                ))}
              </div>
            ))}

          {tabActiva === 'colaborando' &&
            (colaborando.length === 0 ? (
              <div className="p-10 bg-[#09064a] rounded-2xl border border-indigo-300/20 text-center text-amber-50/70 text-sm">
                Aún no colaboras en otros proyectos.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {colaborando.map((proyecto) => (
                  <ProjectCard
                    key={proyecto.id}
                    id={proyecto.id}
                    estado={(proyecto.project_status || 'EN DESARROLLO').toUpperCase()}
                    titulo={proyecto.title}
                    descripcion={proyecto.description}
                    tags={
                      proyecto.estimated_duration_months
                        ? [`${proyecto.estimated_duration_months} meses`]
                        : []
                    }
                    vacantes={0}
                    lider="Equipo RACOODE"
                  />
                ))}
              </div>
            ))}

          {tabActiva === 'propuestas' &&
            (misPropuestas.length === 0 ? (
              <div className="p-10 bg-[#09064a] rounded-2xl border border-indigo-300/20 text-center text-amber-50/70 text-sm">
                No has enviado propuestas de proyecto todavía.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {misPropuestas.map((prop) => {
                  const badge = mapBadgeStatus(prop.moderation_status);
                  return (
                    <div
                      key={prop.id}
                      className="p-5 sm:p-6 bg-[#09064a] rounded-2xl border border-indigo-300/25 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                    >
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-3 flex-wrap">
                          <StatusBadge status={badge} />
                          <span className="text-amber-50/60 text-xs">
                            Enviada el {formatearFecha(prop.created_at)}
                          </span>
                        </div>
                        <h3 className="text-amber-50 text-lg font-bold font-['Jost']">
                          {prop.title}
                        </h3>
                        <p className="text-amber-50/75 text-sm">
                          {badge === 'PENDIENTE'
                            ? 'En revisión por el equipo de RACOODE.'
                            : badge === 'RECHAZADO'
                            ? prop.rejection_reason ||
                              'La propuesta no fue aprobada en esta ocasión.'
                            : 'Proyecto publicado y visible en el catálogo.'}
                        </p>
                      </div>

                      {badge === 'APROBADO' && (
                        <Button href={`/proyectos/${prop.id}`} variant="secondary" size="sm">
                          Ver Proyecto
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
        </>
      )}
    </div>
  );
}