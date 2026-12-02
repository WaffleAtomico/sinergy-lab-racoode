'use client';

import React, { useState } from 'react';
import { Button } from '../../../components/Button';

export default function NuevoProyectoPage() {
  const [titulo, setTitulo] = useState('');
  const [area, setArea] = useState('Desarrollo de Software');
  const [descripcion, setDescripcion] = useState('');
  const [objetivos, setObjetivos] = useState('');
  const [tagsTexto, setTagsTexto] = useState('');
  const [vacantesEstimadas, setVacantesEstimadas] = useState('2');
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !descripcion.trim()) return;
    // Aquí conectarás tu POST a /api/proyectos
    setEnviado(true);
  };

  if (enviado) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-16 pb-24">
        <div className="p-8 sm:p-10 bg-[#09064a] rounded-3xl border border-purple-500/40 text-center flex flex-col items-center gap-5 shadow-xl">
          <span className="px-4 py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-300/25 rounded-full text-xs font-semibold uppercase tracking-wider">
            Propuesta Enviada
          </span>
          <h1 className="text-3xl sm:text-4xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
            ¡Tu proyecto está en revisión!
          </h1>
          <p className="text-amber-50/80 text-sm sm:text-base leading-relaxed max-w-md">
            Recibimos tu propuesta <strong className="text-amber-50">{titulo}</strong>. El equipo administrador de RACOODE la revisará pronto y recibirás una notificación.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2 w-full sm:w-auto">
            <Button href="/mis-proyectos" variant="primary">
              Ir a Mis Proyectos
            </Button>
            <Button
              onClick={() => {
                setTitulo('');
                setDescripcion('');
                setObjetivos('');
                setTagsTexto('');
                setEnviado(false);
              }}
              variant="secondary"
            >
              Enviar otra propuesta
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16 sm:pb-20 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Button href="/proyectos" variant="ghost" size="sm" className="w-fit -ml-3">
          ← Volver a Proyectos
        </Button>
        <h1 className="text-4xl sm:text-5xl font-normal font-['Lalezar'] uppercase leading-[1.05] tracking-wider">
          <span className="text-amber-50">PROPONER </span>
          <span className="text-indigo-300">PROYECTO</span>
        </h1>
        <p className="text-amber-50/75 text-sm sm:text-base">
          Comparte tu idea con la comunidad del ITESO. Una vez aprobada, podrás publicar vacantes y armar tu equipo.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-6 sm:p-8 bg-[#09064a] rounded-3xl border border-indigo-300/25 flex flex-col gap-6 shadow-lg"
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="project-title" className="text-amber-50 text-sm font-semibold">
            Nombre del Proyecto *
          </label>
          <input
            id="project-title"
            type="text"
            required
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ej. BioCampus: Monitor Sensorial de Microclimas"
            className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="project-area" className="text-amber-50 text-sm font-semibold">
              Área Principal
            </label>
            <select
              id="project-area"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500 transition"
            >
              <option value="Desarrollo de Software">Desarrollo de Software</option>
              <option value="Hardware / IoT">Hardware / IoT</option>
              <option value="Diseño UI/UX">Diseño UI/UX</option>
              <option value="Datos / IA">Datos / IA</option>
              <option value="Sustentabilidad">Sustentabilidad</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="project-vacancies" className="text-amber-50 text-sm font-semibold">
              Vacantes Estimadas
            </label>
            <input
              id="project-vacancies"
              type="number"
              min={0}
              max={20}
              value={vacantesEstimadas}
              onChange={(e) => setVacantesEstimadas(e.target.value)}
              className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500 transition"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="project-description" className="text-amber-50 text-sm font-semibold">
            Descripción General *
          </label>
          <textarea
            id="project-description"
            required
            rows={4}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Explica qué problema resuelve tu proyecto y cuál es su impacto en el campus..."
            className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition resize-none"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="project-objectives" className="text-amber-50 text-sm font-semibold">
            Objetivos y Entregables
          </label>
          <textarea
            id="project-objectives"
            rows={3}
            value={objetivos}
            onChange={(e) => setObjetivos(e.target.value)}
            placeholder="Ej. Prototipo funcional en 8 semanas, dashboard web y documentación técnica."
            className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition resize-none"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="project-tags" className="text-amber-50 text-sm font-semibold">
            Tecnologías / Etiquetas (separadas por coma)
          </label>
          <input
            id="project-tags"
            type="text"
            value={tagsTexto}
            onChange={(e) => setTagsTexto(e.target.value)}
            placeholder="Ej. React, TypeScript, IoT, Figma"
            className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition"
          />
        </div>

        <div className="pt-2 flex flex-col sm:flex-row justify-end gap-3">
          <Button href="/proyectos" variant="secondary">
            Cancelar
          </Button>
          <Button type="submit" variant="primary">
            Enviar Propuesta
          </Button>
        </div>
      </form>
    </div>
  );
}