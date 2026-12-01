'use client';

import React, { useState } from 'react';
import { Button } from '../../components/Button';
import { ProjectCard } from '../../components/ProjectCard';

const ESTADOS = ['Todos', 'RECLUTANDO', 'EN DESARROLLO', 'FINALIZADO'];

const PROYECTOS = [
  {
    id: 1,
    estado: 'RECLUTANDO',
    titulo: 'BioCampus: Monitor Sensorial de Microclimas',
    descripcion:
      'Red de nodos IoT de bajo costo para medir temperatura, humedad y radiación UV en áreas verdes del campus.',
    tags: ['IoT', 'Sustentabilidad', 'Hardware'],
    vacantes: 2,
    lider: 'Andrea Morales',
  },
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
  {
    id: 3,
    estado: 'RECLUTANDO',
    titulo: 'AuraLab: Simulador de Circuitos en Web',
    descripcion:
      'Entorno interactivo en navegador para prácticas de electrónica digital y microcontroladores.',
    tags: ['Web', 'TypeScript', 'Educación'],
    vacantes: 3,
    lider: 'Carlos Ibarra',
  },
  {
    id: 4,
    estado: 'FINALIZADO',
    titulo: 'EcoMap: Puntos de Reciclaje Inteligente',
    descripcion:
      'Mapa interactivo del campus con clasificación de residuos y métricas de reciclaje por edificio.',
    tags: ['Mapas', 'Sustentabilidad', 'Frontend'],
    vacantes: 0,
    lider: 'Valeria Gómez',
  },
];

export default function ProyectosPage() {
  const [estadoActivo, setEstadoActivo] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');

  const proyectosFiltrados = PROYECTOS.filter((p) => {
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
            placeholder="Buscar por nombre, líder o tecnología..."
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
      {proyectosFiltrados.length === 0 ? (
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