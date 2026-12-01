'use client';

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/Button';
import { StatusBadge } from '../../components/StatusBadge';

const METRICAS = [
  { titulo: 'Propuestas Pendientes', valor: '5', detalle: 'Requieren revisión' },
  { titulo: 'Proyectos Activos', valor: '24', detalle: '+3 este mes' },
  { titulo: 'Usuarios Registrados', valor: '312', detalle: 'Comunidad ITESO' },
  { titulo: 'Reportes Abiertos', valor: '1', detalle: 'Prioridad baja' },
];

const PROPUESTAS_INICIALES = [
  {
    id: 101,
    proyecto: 'EcoMap: Puntos de Reciclaje Inteligente',
    creador: 'Valeria Gómez',
    carrera: 'Ingeniería Ambiental',
    fecha: '26 Nov, 2026',
    estado: 'PENDIENTE',
  },
  {
    id: 102,
    proyecto: 'CodeMentor ITESO',
    creador: 'Diego Hernández',
    carrera: 'Ing. en Desarrollo de Software',
    fecha: '25 Nov, 2026',
    estado: 'PENDIENTE',
  },
  {
    id: 103,
    proyecto: 'BioCampus: Monitor Sensorial',
    creador: 'Andrea Morales',
    carrera: 'Ingeniería Ambiental',
    fecha: '10 Oct, 2026',
    estado: 'APROBADO',
  },
];

export default function AdminPage() {
  const { user, isLoading } = useAuth();
  const [propuestas, setPropuestas] = useState(PROPUESTAS_INICIALES);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 text-amber-50/70 text-sm">
        Verificando permisos...
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 pt-16 pb-24">
        <div className="p-8 sm:p-10 bg-[#09064a] rounded-3xl border border-rose-500/35 text-center flex flex-col items-center gap-4 shadow-xl">
          <StatusBadge status="RECHAZADO" />
          <h1 className="text-3xl sm:text-4xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
            Acceso Restringido
          </h1>
          <p className="text-amber-50/75 text-sm sm:text-base leading-relaxed">
            Esta sección es exclusiva para administradores de RACOODE. Si cuentas con permisos de staff, inicia sesión con tu cuenta autorizada.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2 w-full sm:w-auto">
            <Button href="/" variant="secondary">
              Volver al Inicio
            </Button>
            <Button href="/login" variant="primary">
              Iniciar Sesión como Admin
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const actualizarEstado = (id: number, nuevoEstado: string) => {
    setPropuestas((prev) =>
      prev.map((p) => (p.id === id ? { ...p, estado: nuevoEstado } : p))
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16 sm:pb-20 flex flex-col gap-8 sm:gap-10">
      <div className="flex flex-col gap-2">
        <span className="w-fit px-3 py-1 bg-purple-500/20 rounded-full text-indigo-300 text-xs font-semibold font-['Jost'] uppercase tracking-wider">
          RACOODE STAFF
        </span>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-normal font-['Lalezar'] uppercase leading-[1.05] tracking-wider">
          <span className="text-amber-50">PANEL DE </span>
          <span className="text-indigo-300">ADMINISTRACIÓN</span>
        </h1>
        <p className="text-amber-50/75 text-sm sm:text-base">
          Gestiona propuestas de nuevos proyectos, supervisa equipos activos y modera la plataforma.
        </p>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {METRICAS.map((m) => (
          <div
            key={m.titulo}
            className="p-5 bg-[#09064a] rounded-2xl border border-indigo-300/25 flex flex-col gap-1"
          >
            <span className="text-amber-50/70 text-xs font-semibold font-['Jost'] uppercase tracking-wide">
              {m.titulo}
            </span>
            <span className="text-indigo-300 text-4xl font-['Lalezar'] tracking-wide leading-tight">
              {m.valor}
            </span>
            <span className="text-amber-50/60 text-xs">{m.detalle}</span>
          </div>
        ))}
      </section>

      <section className="bg-[#09064a] rounded-2xl border border-indigo-300/25 overflow-hidden flex flex-col">
        <div className="p-5 sm:p-6 border-b border-indigo-300/20 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <h2 className="text-amber-50 text-lg font-bold font-['Jost']">
            Solicitudes de Proyectos
          </h2>
          <span className="text-amber-50/60 text-xs">
            Mostrando {propuestas.length} registros recientes
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#050236]/80 text-indigo-300 text-xs font-['Jost'] uppercase tracking-wider border-b border-indigo-300/20">
                <th className="py-3.5 px-5">Proyecto</th>
                <th className="py-3.5 px-5">Solicitante</th>
                <th className="py-3.5 px-5">Fecha</th>
                <th className="py-3.5 px-5">Estado</th>
                <th className="py-3.5 px-5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-300/15 text-sm">
              {propuestas.map((item) => (
                <tr key={item.id} className="hover:bg-[#130e66]/40 transition">
                  <td className="py-4 px-5 font-semibold text-amber-50">
                    {item.proyecto}
                  </td>
                  <td className="py-4 px-5">
                    <div className="flex flex-col">
                      <span className="text-amber-50">{item.creador}</span>
                      <span className="text-amber-50/60 text-xs">{item.carrera}</span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-amber-50/75 text-xs whitespace-nowrap">
                    {item.fecha}
                  </td>
                  <td className="py-4 px-5">
                    <StatusBadge status={item.estado} />
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        onClick={() => actualizarEstado(item.id, 'APROBADO')}
                        variant="primary"
                        size="sm"
                      >
                        Aprobar
                      </Button>
                      <Button
                        onClick={() => actualizarEstado(item.id, 'RECHAZADO')}
                        variant="danger"
                        size="sm"
                      >
                        Rechazar
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}