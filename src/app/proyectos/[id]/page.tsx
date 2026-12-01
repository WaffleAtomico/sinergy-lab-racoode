'use client';

import React, { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '../../../components/Button';
import { StatusBadge } from '../../../components/StatusBadge';
import { VacancyCard } from '../../../components/VacancyCard';

const PROYECTOS_DATA = [
  {
    id: '1',
    titulo: 'BioCampus: Monitor Sensorial de Microclimas',
    estado: 'RECLUTANDO',
    lider: 'Andrea Morales',
    carreraLider: 'Ingeniería Ambiental',
    fechaInicio: '10 Oct, 2026',
    descripcion:
      'Red de nodos IoT de bajo costo para medir temperatura, humedad y radiación UV en áreas verdes del campus del ITESO. Los datos se visualizan en un dashboard abierto para investigación y toma de decisiones sustentables.',
    objetivos: [
      'Desplegar 6 nodos sensores alimentados con paneles solares en el campus.',
      'Construir un dashboard web en tiempo real con mapas térmicos históricos.',
      'Documentar la arquitectura de hardware y software como proyecto de código abierto.',
    ],
    tags: ['IoT', 'Sustentabilidad', 'Hardware', 'React', 'ESP32'],
    equipo: [
      { nombre: 'Andrea Morales', rol: 'Líder de Proyecto' },
      { nombre: 'Carlos Ibarra', rol: 'Hardware & Electrónica' },
      { nombre: 'Sofía Reyes', rol: 'Diseño UI/UX' },
    ],
    vacantes: [
      {
        id: 1,
        rol: 'Desarrollador Frontend (React / Tailwind)',
        proyecto: 'BioCampus: Monitor Sensorial de Microclimas',
        lider: 'Andrea Morales',
        area: 'Desarrollo',
        modalidad: 'Híbrido • Campus ITESO',
        dedicacion: '6 hrs / semana',
        descripcion:
          'Construir el dashboard de visualización de mapas térmicos y gráficas históricas de sensores.',
        requisitos: ['React', 'Tailwind CSS', 'Consumo de APIs REST'],
        estado: 'ABIERTA',
      },
      {
        id: 3,
        rol: 'Ingeniero de Firmware / Microcontroladores',
        proyecto: 'BioCampus: Monitor Sensorial de Microclimas',
        lider: 'Carlos Ibarra',
        area: 'Hardware / IoT',
        modalidad: 'Presencial • Lab Electrónica',
        dedicacion: '8 hrs / semana',
        descripcion:
          'Programar nodos ESP32 con lectura de sensores ambientales y transmisión MQTT de bajo consumo.',
        requisitos: ['C / C++', 'ESP32', 'Electrónica básica'],
        estado: 'ABIERTA',
      },
    ],
  },
];

function DetalleProyectoContent() {
  const params = useParams();
  const id = String(params?.id ?? '1');

  const proyecto =
    PROYECTOS_DATA.find((p) => p.id === id) ?? PROYECTOS_DATA[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16 sm:pb-20 flex flex-col gap-10">
      <div>
        <Button href="/proyectos" variant="ghost" size="sm" className="-ml-3">
          ← Volver a Proyectos
        </Button>
      </div>

      {/* ENCABEZADO DEL PROYECTO */}
      <section className="p-6 sm:p-10 bg-[#09064a] rounded-3xl border border-indigo-300/25 flex flex-col gap-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <StatusBadge status={proyecto.estado} />
            <span className="text-amber-50/60 text-xs">
              Iniciado el {proyecto.fechaInicio}
            </span>
          </div>
          <span className="text-indigo-300 text-xs font-semibold uppercase tracking-wide">
            {proyecto.vacantes.length} vacantes disponibles
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <h1 className="text-3xl sm:text-5xl font-normal font-['Lalezar'] uppercase leading-[1.08] tracking-wider text-amber-50">
            {proyecto.titulo}
          </h1>
          <p className="text-amber-50/80 text-sm sm:text-base leading-relaxed max-w-4xl">
            {proyecto.descripcion}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {proyecto.tags.map((tag) => (
            <span
              key={tag}
              className="px-3.5 py-1 bg-[#130e66] rounded-full text-indigo-300 text-xs font-medium"
            >
              {tag}
            </span>
          ))}
        </div>
      </section>

      {/* OBJETIVOS Y EQUIPO */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 sm:p-8 bg-[#09064a] rounded-2xl border border-indigo-300/25 flex flex-col gap-4">
          <h2 className="text-amber-50 text-xl font-bold font-['Jost']">
            Objetivos y Entregables
          </h2>
          <ul className="flex flex-col gap-3">
            {proyecto.objetivos.map((obj, idx) => (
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
            {proyecto.equipo.map((miembro) => (
              <div
                key={miembro.nombre}
                className="p-3.5 bg-[#130e66]/70 rounded-xl border border-indigo-300/15 flex flex-col"
              >
                <span className="text-amber-50 text-sm font-semibold">
                  {miembro.nombre}
                </span>
                <span className="text-indigo-300 text-xs">{miembro.rol}</span>
              </div>
            ))}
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
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {proyecto.vacantes.map((vacante) => (
            <VacancyCard key={vacante.id} {...vacante} />
          ))}
        </div>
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