'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';

interface NotificacionReal {
  id: number;
  notification_type?: string;
  type?: string;
  tipo?: string;
  title?: string;
  titulo?: string;
  message?: string;
  mensaje?: string;
  read_at?: string | null;
  created_at?: string;
}

export default function NotificacionesPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [notificaciones, setNotificaciones] = useState<NotificacionReal[]>([]);
  const [loading, setLoading] = useState(true);
  const [soloNoLeidas, setSoloNoLeidas] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    let active = true;

    async function loadNotificaciones() {
      await Promise.resolve();
      if (!active) return;

      if (!user?.id) {
        setNotificaciones([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await fetch(`/api/notifications?recipientId=${user.id}`);
        if (!active) return;
        if (res.ok) {
          const data = await res.json();
          setNotificaciones(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error('Error cargando notificaciones:', error);
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadNotificaciones();
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  const marcarComoLeida = async (id: number) => {
    const now = new Date().toISOString();
    setNotificaciones((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read_at: now } : n))
    );

    try {
      await fetch(`/api/notifications?id=${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ readAt: now }),
      });
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (error) {
      console.error('Error marcando notificación como leída:', error);
    }
  };

  const marcarTodasLeidas = async () => {
    const noLeidas = notificaciones.filter((n) => !n.read_at);
    if (noLeidas.length === 0) return;

    const now = new Date().toISOString();
    setNotificaciones((prev) => prev.map((n) => ({ ...n, read_at: now })));

    try {
      await Promise.all(
        noLeidas.map((n) =>
          fetch(`/api/notifications?id=${n.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ readAt: now }),
          })
        )
      );
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (error) {
      console.error('Error marcando todas como leídas:', error);
    }
  };

  const formatearFecha = (fechaIso?: string) => {
    if (!fechaIso) return 'Reciente';
    const fecha = new Date(fechaIso);
    if (Number.isNaN(fecha.getTime())) return 'Reciente';
    return fecha.toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const listaVisible = soloNoLeidas
    ? notificaciones.filter((n) => !n.read_at)
    : notificaciones;

  const noLeidasCount = notificaciones.filter((n) => !n.read_at).length;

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

        <Button
          onClick={marcarTodasLeidas}
          variant="secondary"
          size="sm"
          disabled={noLeidasCount === 0}
        >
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
          No leídas ({noLeidasCount})
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        {loading ? (
          <div className="p-10 bg-[#09064a] rounded-2xl border border-indigo-300/20 text-center text-amber-50/70 text-sm">
            Cargando tus notificaciones...
          </div>
        ) : listaVisible.length === 0 ? (
          <div className="p-10 bg-[#09064a] rounded-2xl border border-indigo-300/20 text-center text-amber-50/70 text-sm">
            No tienes notificaciones pendientes por el momento.
          </div>
        ) : (
          listaVisible.map((item) => {
            const leida = Boolean(item.read_at);
            const tipo = item.notification_type || item.type || item.tipo || 'Aviso';
            const titulo = item.title || item.titulo || 'Notificación';
            const mensaje = item.message || item.mensaje || '';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (!leida) void marcarComoLeida(item.id);
                }}
                className={`w-full text-left p-5 rounded-2xl border transition flex flex-col sm:flex-row justify-between items-start gap-4 ${
                  leida
                    ? 'bg-[#09064a]/60 border-indigo-300/15'
                    : 'bg-[#09064a] border-purple-500/50 shadow-md shadow-purple-900/20 cursor-pointer hover:border-purple-400'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                      leida ? 'bg-indigo-300/30' : 'bg-purple-500'
                    }`}
                  />
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 bg-[#130e66] rounded-full text-indigo-300 text-[11px] font-semibold font-['Jost'] uppercase">
                        {tipo}
                      </span>
                      <span className="text-amber-50/60 text-xs">
                        {formatearFecha(item.created_at)}
                      </span>
                    </div>
                    <h3 className="text-amber-50 text-base font-bold font-['Jost']">
                      {titulo}
                    </h3>
                    <p className="text-amber-50/75 text-sm leading-relaxed">
                      {mensaje}
                    </p>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}