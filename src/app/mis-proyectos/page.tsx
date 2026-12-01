'use client';

import React, { useState } from 'react';
import { Button } from '../../components/Button';
import { ProjectCard } from '../../components/ProjectCard';
import { StatusBadge } from '../../components/StatusBadge';

type TabKey = 'liderando' | 'colaborando' | 'propuestas';

const LIDERANDO = [
  {
    id: 1,
    estado: 'RECLUTANDO',
    titulo: 'BioCampus: Monitor Sensorial de Microclimas',
    descripcion:
      'Red de nodos IoT de bajo costo para medir temperatura, humedad y radiación UV en áreas verdes del campus.',
    tags: ['IoT', 'Sustentabilidad', 'Hardware'],
    vacantes: 2,
    lider: 'Tú (Andrea Morales)',
  },
];

const COLABORANDO = [
  {
    id: 2,
    estado: 'EN DESARROLLO',
    titulo: 'Rutas ITESO: Movilidad Compartida',
    descripcion:
      'Aplicación móvil para coordinar traslados seguros entre estudiantes con verificación institucional.',
    tags: ['Móvil', 'React Native', 'Backend'],
    vacantes: 1,
    lider: 'Mateo Silva',
  },
];

const MIS_PROPUESTAS = [
  {
    id: 101,
    titulo: 'EcoMap: Puntos de Reciclaje Inteligente',
    fecha: '26 Nov, 2026',
    estado: 'PENDIENTE',
    comentarios: 'En revisión por el equipo de RACOODE.',
  },
  {
    id: 103,
    titulo: 'BioCampus: Monitor Sensorial de Microclimas',
    fecha: '10 Oct, 2026',
    estado: 'APROBADO',
    comentarios: 'Proyecto publicado y visible en el catálogo.',
  },
];

export default function MisProyectosPage() {
  const [tabActiva, setTabActiva] = useState<TabKey>('liderando');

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
          Liderando ({LIDERANDO.length})
        </Button>
        <Button
          onClick={() => setTabActiva('colaborando')}
          variant={tabActiva === 'colaborando' ? 'primary' : 'secondary'}
          size="sm"
          className="shrink-0"
        >
          Colaborando ({COLABORANDO.length})
        </Button>
        <Button
          onClick={() => setTabActiva('propuestas')}
          variant={tabActiva === 'propuestas' ? 'primary' : 'secondary'}
          size="sm"
          className="shrink-0"
        >
          Mis Propuestas ({MIS_PROPUESTAS.length})
        </Button>
      </div>

      {/* CONTENIDO DE PESTAÑAS */}
      {tabActiva === 'liderando' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {LIDERANDO.map((proyecto) => (
            <ProjectCard key={proyecto.id} {...proyecto} />
          ))}
        </div>
      )}

      {tabActiva === 'colaborando' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {COLABORANDO.map((proyecto) => (
            <ProjectCard key={proyecto.id} {...proyecto} />
          ))}
        </div>
      )}

      {tabActiva === 'propuestas' && (
        <div className="flex flex-col gap-4">
          {MIS_PROPUESTAS.map((prop) => (
            <div
              key={prop.id}
              className="p-5 sm:p-6 bg-[#09064a] rounded-2xl border border-indigo-300/25 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-3 flex-wrap">
                  <StatusBadge status={prop.estado} />
                  <span className="text-amber-50/60 text-xs">
                    Enviada el {prop.fecha}
                  </span>
                </div>
                <h3 className="text-amber-50 text-lg font-bold font-['Jost']">
                  {prop.titulo}
                </h3>
                <p className="text-amber-50/75 text-sm">{prop.comentarios}</p>
              </div>

              {prop.estado === 'APROBADO' && (
                <Button href="/proyectos/1" variant="secondary" size="sm">
                  Ver Proyecto
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}