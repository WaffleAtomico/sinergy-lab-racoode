'use client';

import React, { useState } from 'react';
import { Button } from '../../components/Button';

const NOTIFICACIONES_INICIALES = [
  {
    id: 1,
    tipo: 'Postulación',
    titulo: 'Tu postulación en BioCampus fue aceptada',
    mensaje: 'Andrea Morales te agregó como colaborador en el equipo de Desarrollo Frontend.',
    fecha: 'Hace 2 horas',
    leida: false,
  },
  {
    id: 2,
    tipo: 'Avance',
    titulo: 'Nuevo avance publicado en BioCampus',
    mensaje: 'Sofía Reyes subió los wireframes de alta fidelidad del mapa térmico.',
    fecha: 'Hace 1 día',
    leida: false,
  },
  {
    id: 3,
    tipo: 'Sistema',
    titulo: 'Recordatorio de actualización de proyecto',
    mensaje: 'Han pasado 15 días desde el último reporte de avance de tu equipo.',
    fecha: 'Hace 3 días',
    leida: true,
  },
];

export default function NotificacionesPage() {
  const [notificaciones, setNotificaciones] = useState(NOTIFICACIONES_INICIALES);
  const [soloNoLeidas, setSoloNoLeidas] = useState(false);

  const marcarTodasLeidas = () => {
    setNotificaciones((prev) => prev.map((n) => ({ ...n, leida: true })));
  };

  const listaVisible = soloNoLeidas
    ? notificaciones.filter((n) => !n.leida)
    : notificaciones;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16 sm:pb-20 flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-4xl sm:text-5xl font-normal font-['Lalezar'] uppercase leading-none tracking-wider">
            <span className="text-amber-50">NOTIFICACIONES</span>
          </h1>
          <p className="text-amber-50/75 text-sm sm:text-base">
            Mantente al día con tus postulaciones, equipos y avisos de Synergy Lab.
          </p>
        </div>

        <Button onClick={marcarTodasLeidas} variant="secondary" size="sm">
          Marcar todas como leídas
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <Button
          onClick={() => setSoloNoLeidas(false)}
          variant={!soloNoLeidas ? 'primary' : 'secondary'}
          size="sm"
        >
          Todas ({notificaciones.length})
        </Button>
        <Button
          onClick={() => setSoloNoLeidas(true)}
          variant={soloNoLeidas ? 'primary' : 'secondary'}
          size="sm"
        >
          No leídas ({notificaciones.filter((n) => !n.leida).length})
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        {listaVisible.length === 0 ? (
          <div className="p-10 bg-[#09064a] rounded-2xl border border-indigo-300/20 text-center text-amber-50/70 text-sm">
            No tienes notificaciones pendientes.
          </div>
        ) : (
          listaVisible.map((item) => (
            <div
              key={item.id}
              className={`p-5 rounded-2xl border transition flex flex-col sm:flex-row justify-between items-start gap-4 ${
                item.leida
                  ? 'bg-[#09064a]/60 border-indigo-300/15'
                  : 'bg-[#09064a] border-purple-500/50 shadow-md shadow-purple-900/20'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <span
                  className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                    item.leida ? 'bg-indigo-300/30' : 'bg-purple-500'
                  }`}
                />
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 bg-[#130e66] rounded-full text-indigo-300 text-[11px] font-semibold font-['Jost'] uppercase">
                      {item.tipo}
                    </span>
                    <span className="text-amber-50/60 text-xs">{item.fecha}</span>
                  </div>
                  <h3 className="text-amber-50 text-base font-bold font-['Jost']">
                    {item.titulo}
                  </h3>
                  <p className="text-amber-50/75 text-sm leading-relaxed">
                    {item.mensaje}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}