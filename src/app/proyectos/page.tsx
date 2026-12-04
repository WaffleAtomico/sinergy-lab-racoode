'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { ProjectCard } from '../../components/ProjectCard';

const ESTADOS = ['Todos', 'RECLUTANDO', 'EN DESARROLLO', 'FINALIZADO'];

interface RawProject {
  id: number;
  title: string;
  description: string;
  estimated_duration_months?: number;
  created_by?: string;
  moderation_status?: string;
  project_status?: string | null;
}

interface RawVacancy {
  id: number;
  project_id: number;
  status: string;
}

interface RawProfile {
  id: string;
  full_name?: string;
}

export default function ProyectosPage() {
  const [estadoActivo, setEstadoActivo] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading] = useState(true);
  const [proyectos, setProyectos] = useState<
    Array<{
      id: number;
      estado: string;
      titulo: string;
      descripcion: string;
      tags: string[];
      vacantes: number;
      lider: string;
    }>
  >([]);

  useEffect(() => {
    let active = true;

    async function cargarProyectos() {
      try {
        setLoading(true);
        const [projRes, vacRes, profRes] = await Promise.all([
          fetch('/api/projects?limit=100'),
          fetch('/api/vacancies').catch(() => null),
          fetch('/api/profiles?limit=200').catch(() => null),
        ]);

        if (!active) return;

        const projData: RawProject[] = projRes.ok ? await projRes.json() : [];
        const vacData: RawVacancy[] =
          vacRes && vacRes.ok ? await vacRes.json() : [];
        const profData: RawProfile[] =
          profRes && profRes.ok ? await profRes.json() : [];

        const profilesMap = new Map<string, string>();
        if (Array.isArray(profData)) {
          profData.forEach((p) => {
            if (p.id && p.full_name) profilesMap.set(p.id, p.full_name);
          });
        }

        const aprobados = (Array.isArray(projData) ? projData : []).filter(
          (p) => (p.moderation_status || '').toLowerCase() === 'approved'
        );

        const mapeados = aprobados.map((p) => {
          const vacantesAbiertas = (Array.isArray(vacData) ? vacData : []).filter(
            (v) =>
              Number(v.project_id) === Number(p.id) &&
              (v.status || 'open').toLowerCase() === 'open'
          ).length;

          const rawStatus = (p.project_status || 'recruiting').toLowerCase();
          let estadoLegible = 'RECLUTANDO';
          if (rawStatus === 'in_progress' || rawStatus === 'en desarrollo' || rawStatus === 'active') {
            estadoLegible = 'EN DESARROLLO';
          } else if (rawStatus === 'completed' || rawStatus === 'finalizado') {
            estadoLegible = 'FINALIZADO';
          }

          return {
            id: p.id,
            estado: estadoLegible,
            titulo: p.title,
            descripcion: p.description,
            tags: p.estimated_duration_months
              ? [`${p.estimated_duration_months} meses`]
              : [],
            vacantes: vacantesAbiertas,
            lider:
              (p.created_by && profilesMap.get(p.created_by)) ||
              'Líder RACOODE',
          };
        });

        setProyectos(mapeados);
      } catch (err) {
        console.error('Error cargando proyectos:', err);
      } finally {
        if (active) setLoading(false);
      }
    }

    void cargarProyectos();
    return () => {
      active = false;
    };
  }, []);

  const proyectosFiltrados = proyectos.filter((p) => {
    const coincideEstado =
      estadoActivo === 'Todos' || p.estado === estadoActivo;
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      p.titulo.toLowerCase().includes(texto) ||
      p.descripcion.toLowerCase().includes(texto) ||
      p.lider.toLowerCase().includes(texto) ||
      p.tags.some((t) => t.toLowerCase().includes(texto));
    return coincideEstado && coincideTexto;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16 sm:pb-20 flex flex-col gap-8 sm:gap-10">
      {/* ENCABEZADO Y BUSCADOR */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 sm:gap-8">
        <div className="max-w-2xl flex flex-col gap-3">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-normal font-['Lalezar'] uppercase leading-[1.05] tracking-wider">
            <span className="text-amber-50">CATÁLOGO DE </span>
            <span className="text-indigo-300">PROYECTOS</span>
          </h1>
          <p className="text-amber-50/75 text-sm sm:text-base leading-relaxed">
            Explora las iniciativas activas en Synergy Lab, conoce sus objetivos y únete a un equipo.
          </p>
          <div className="pt-1">
            <Button href="/proyectos/nuevo" variant="primary" size="md">
              + Proponer Nuevo Proyecto
            </Button>
          </div>
        </div>

        <div className="w-full lg:w-[440px] p-4 sm:p-5 bg-[#09064a] rounded-2xl border border-indigo-300/25 flex flex-col gap-3">
          <h2 className="text-amber-50 text-base sm:text-lg font-bold font-['Jost']">
            Buscar Proyecto
          </h2>
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, líder o duración..."
            className="w-full px-4 py-2.5 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/50 text-sm focus:outline-none focus:border-purple-500 transition"
          />
        </div>
      </div>

      {/* FILTROS POR ESTADO */}
      <div className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {ESTADOS.map((estado) => (
          <Button
            key={estado}
            onClick={() => setEstadoActivo(estado)}
            variant={estadoActivo === estado ? 'primary' : 'secondary'}
            size="sm"
            className="shrink-0"
          >
            {estado}
          </Button>
        ))}
      </div>

      {/* LISTADO DE PROYECTOS */}
      {loading ? (
        <div className="p-10 bg-[#09064a] rounded-2xl border border-indigo-300/20 text-center text-amber-50/70 text-sm">
          Cargando catálogo de proyectos...
        </div>
      ) : proyectosFiltrados.length === 0 ? (
        <div className="p-10 bg-[#09064a] rounded-2xl border border-indigo-300/20 text-center text-amber-50/70 text-sm">
          No se encontraron proyectos con esos criterios.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {proyectosFiltrados.map((proyecto) => (
            <ProjectCard key={proyecto.id} {...proyecto} />
          ))}
        </div>
      )}
    </div>
  );
}