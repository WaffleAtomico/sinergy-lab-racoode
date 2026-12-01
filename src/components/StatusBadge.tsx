import React from 'react';

export type StatusType =
  | 'RECLUTANDO'
  | 'EN DESARROLLO'
  | 'FINALIZADO'
  | 'PENDIENTE'
  | 'APROBADO'
  | 'RECHAZADO'
  | 'ABIERTA'
  | 'CERRADA';

interface StatusBadgeProps {
  status: StatusType | string;
  className?: string;
}

const STATUS_STYLES: Record<string, string> = {
  RECLUTANDO: 'bg-purple-500/20 text-indigo-300 border-indigo-300/25',
  'EN DESARROLLO': 'bg-sky-500/20 text-sky-300 border-sky-300/25',
  FINALIZADO: 'bg-slate-500/20 text-slate-300 border-slate-300/25',
  PENDIENTE: 'bg-amber-500/20 text-amber-300 border-amber-300/25',
  APROBADO: 'bg-emerald-500/20 text-emerald-300 border-emerald-300/25',
  RECHAZADO: 'bg-rose-500/20 text-rose-300 border-rose-300/25',
  ABIERTA: 'bg-emerald-500/20 text-emerald-300 border-emerald-300/25',
  CERRADA: 'bg-rose-500/20 text-rose-300 border-rose-300/25',
};

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const key = status.toUpperCase();
  const colorClasses =
    STATUS_STYLES[key] ?? 'bg-purple-500/20 text-indigo-300 border-indigo-300/25';

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full border text-[11px] font-semibold font-['Jost'] uppercase tracking-wide whitespace-nowrap ${colorClasses} ${className}`}
    >
      {status}
    </span>
  );
}