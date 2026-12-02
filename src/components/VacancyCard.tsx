'use client';

import React from 'react';
import { StatusBadge } from './StatusBadge';
import { Button } from './Button';

export interface VacancyCardProps {
  id: string | number;
  rol: string;
  proyecto: string;
  lider: string;
  area: string;
  modalidad: string;
  dedicacion: string;
  descripcion: string;
  requisitos: string[];
  estado?: string;
  onPostular?: (id: string | number) => void;
}

export function VacancyCard({
  id,
  rol,
  proyecto,
  lider,
  area,
  modalidad,
  dedicacion,
  descripcion,
  requisitos,
  estado = 'ABIERTA',
  onPostular,
}: VacancyCardProps) {
  return (
    <article className="p-5 sm:p-7 bg-[#09064a] rounded-2xl border border-indigo-300/25 flex flex-col justify-between gap-5 hover:border-purple-500/60 transition shadow-lg">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 bg-[#130e66] rounded-full text-indigo-300 text-xs font-semibold font-['Jost'] uppercase tracking-wide">
              {area}
            </span>
            <StatusBadge status={estado} />
          </div>
          <span className="text-amber-50/70 text-xs font-medium">
            {modalidad} • {dedicacion}
          </span>
        </div>

        <div>
          <h3 className="text-amber-50 text-xl font-bold font-['Jost'] leading-snug">
            {rol}
          </h3>
          <p className="text-indigo-300 text-sm font-medium mt-0.5">
            {proyecto}
          </p>
        </div>

        <p className="text-amber-50/80 text-sm leading-relaxed">
          {descripcion}
        </p>

        <div className="flex items-center gap-2 flex-wrap pt-1">
          {requisitos.map((req) => (
            <span
              key={req}
              className="px-3 py-1 bg-[#130e66] rounded-full text-indigo-300 text-xs font-medium"
            >
              {req}
            </span>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-indigo-300/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <span className="text-xs text-amber-50/70">
          Líder: <strong className="text-amber-50 font-medium">{lider}</strong>
        </span>

        <div className="w-full sm:w-auto flex items-center gap-2">
          <Button href={`/vacantes/${id}`} variant="secondary" size="sm" className="flex-1 sm:flex-none">
            Ver Vacante
          </Button>
          {onPostular ? (
            <Button onClick={() => onPostular(id)} variant="primary" size="sm" className="flex-1 sm:flex-none">
              Postularme
            </Button>
          ) : (
            <Button href={`/vacantes/${id}#postular`} variant="primary" size="sm" className="flex-1 sm:flex-none">
              Postularme
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}