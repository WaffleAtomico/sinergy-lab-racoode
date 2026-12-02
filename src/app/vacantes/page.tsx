'use client';

import React, { useState } from 'react';
import { VacancyCard } from '../../components/VacancyCard';

const AREAS = ['Todas', 'Desarrollo', 'Diseño UI/UX', 'Hardware / IoT', 'Datos / IA'];

const VACANTES = [
  {
    id: 1,
    rol: 'Desarrollador Frontend (React / Tailwind)',
    proyecto: 'BioCampus: Monitor Sensorial de Microclimas ITESO',
    lider: 'Andrea Morales',
    area: 'Desarrollo',
    modalidad: 'Híbrido • Campus ITESO',
    dedicacion: '6 hrs / semana',
    descripcion: 'Construir el dashboard de visualización de mapas térmicos y gráficas históricas de sensores.',
    requisitos: ['React', 'Tailwind CSS', 'Consumo de APIs REST'],
    estado: 'ABIERTA',
  },
  {
    id: 2,
    rol: 'Diseñador UI/UX',
    proyecto: 'Rutas ITESO: Movilidad Compartida',
    lider: 'Mateo Silva',
    area: 'Diseño UI/UX',
    modalidad: 'Remoto',
    dedicacion: '5 hrs / semana',
    descripcion: 'Diseñar flujos de reserva de viajes, sistema de reputación y pruebas de usabilidad con alumnos.',
    requisitos: ['Figma', 'Prototipado', 'Design Systems'],
    estado: 'ABIERTA',
  },
  {
    id: 3,
    rol: 'Ingeniero de Firmware / Microcontroladores',
    proyecto: 'BioCampus: Monitor Sensorial de Microclimas ITESO',
    lider: 'Carlos Ibarra',
    area: 'Hardware / IoT',
    modalidad: 'Presencial • Lab Electrónica',
    dedicacion: '8 hrs / semana',
    descripcion: 'Programar nodos ESP32 con lectura de sensores ambientales y transmisión MQTT de bajo consumo.',
    requisitos: ['C / C++', 'ESP32', 'Electrónica básica'],
    estado: 'ABIERTA',
  },
];

export default function VacantesPage() {
  const [areaActiva, setAreaActiva] = useState('Todas');
  const [busqueda, setBusqueda] = useState('');

  const vacantesFiltradas = VACANTES.filter((v) => {
    const coincideArea = areaActiva === 'Todas' || v.area === areaActiva;
    const coincideTexto =
      v.rol.toLowerCase().includes(busqueda.toLowerCase()) ||
      v.proyecto.toLowerCase().includes(busqueda.toLowerCase());
    return coincideArea && coincideTexto;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16 sm:pb-20 flex flex-col gap-8 sm:gap-10">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 sm:gap-8">
        <div className="max-w-2xl flex flex-col gap-2">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-normal font-['Lalezar'] uppercase leading-[1.05] tracking-wider">
            <span className="text-amber-50">VACANTES </span>
            <span className="text-indigo-300">ABIERTAS</span>
          </h1>
          <p className="text-amber-50/75 text-sm sm:text-base leading-relaxed">
            Encuentra roles disponibles en proyectos estudiantiles activos y súmate a un equipo interdisciplinario.
          </p>
        </div>

        <div className="w-full lg:w-[460px] p-4 sm:p-5 bg-[#09064a] rounded-2xl border border-indigo-300/25 flex flex-col gap-3">
          <h2 className="text-amber-50 text-base sm:text-lg font-bold font-['Jost']">
            Buscar Vacante
          </h2>
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por rol, habilidad o proyecto..."
            className="w-full px-4 py-2.5 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/50 text-sm focus:outline-none focus:border-purple-500 transition"
          />
        </div>
      </div>

      {/* FILTROS POR ÁREA */}
      <div className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {AREAS.map((area) => {
          const activo = areaActiva === area;
          return (
            <button
              key={area}
              onClick={() => setAreaActiva(area)}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-['Jost'] whitespace-nowrap shrink-0 transition cursor-pointer ${
                activo
                  ? 'bg-purple-600 text-amber-50 font-semibold shadow-md shadow-purple-600/25'
                  : 'bg-[#09064a] text-amber-50/75 hover:text-amber-50 font-medium border border-indigo-300/25'
              }`}
            >
              {area}
            </button>
          );
        })}
      </div>

      {/* LISTA DE VACANTES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {vacantesFiltradas.map((vacante) => (
          <VacancyCard key={vacante.id} {...vacante} />
        ))}
      </div>
    </div>
  );
}