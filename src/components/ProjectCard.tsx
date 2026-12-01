import React from 'react';
import { StatusBadge, StatusType } from './StatusBadge';
import { Button } from './Button';

export interface ProjectCardProps {
  id: string | number;
  titulo: string;
  descripcion: string;
  estado: StatusType | string;
  tags: string[];
  vacantes: number;
  lider?: string;
}

export function ProjectCard({
  id,
  titulo,
  descripcion,
  estado,
  tags,
  vacantes,
  lider,
}: ProjectCardProps) {
  return (
    <article className="p-6 bg-[#09064a] rounded-2xl border border-indigo-300/25 flex flex-col justify-between gap-5 hover:border-purple-500/60 transition shadow-lg">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <StatusBadge status={estado} />
          <span className="text-amber-50/70 text-xs font-medium">
            {vacantes} {vacantes === 1 ? 'vacante' : 'vacantes'}
          </span>
        </div>

        <h3 className="text-amber-50 text-lg font-bold font-['Jost'] leading-snug">
          {titulo}
        </h3>

        {lider && (
          <p className="text-indigo-300/90 text-xs font-medium -mt-1">
            Líder: {lider}
          </p>
        )}

        <p className="text-amber-50/75 text-sm leading-relaxed line-clamp-3">
          {descripcion}
        </p>
      </div>

      <div className="flex flex-col gap-4 pt-4 border-t border-indigo-300/15">
        <div className="flex items-center gap-2 flex-wrap">
          {tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 bg-[#130e66] rounded-full text-indigo-300 text-xs font-medium"
            >
              {tag}
            </span>
          ))}
        </div>

        <Button href={`/proyectos/${id}`} variant="secondary" fullWidth>
          Ver Detalles
        </Button>
      </div>
    </article>
  );
}