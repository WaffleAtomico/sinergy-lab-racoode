'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '../../../components/Button';
import { StatusBadge } from '../../../components/StatusBadge';
import { useAuth } from '../../../context/AuthContext';
import { createClient } from '../../../lib/supabase/client';

interface SavedCV {
  nombre: string;
  url?: string;
}

interface VacanteDetalle {
  id: string;
  rol: string;
  proyectoId: string;
  proyecto: string;
  lider: string;
  area: string;
  modalidad: string;
  dedicacion: string;
  estado: string;
  descripcion: string;
  responsabilidades: string[];
  requisitos: string[];
}

function normalizeList(raw: unknown, fallback: string[]): string[] {
  if (Array.isArray(raw)) {
    const items = raw.map((item) => String(item).trim()).filter(Boolean);
    return items.length > 0 ? items : fallback;
  }
  if (typeof raw === 'string' && raw.trim()) {
    const items = raw
      .split(/\r?\n|,|;/)
      .map((item) => item.trim())
      .filter(Boolean);
    return items.length > 0 ? items : fallback;
  }
  return fallback;
}

function DetalleVacanteContent() {
  const params = useParams();
  const { user, accessToken } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const id = String(params?.id ?? '');

  const [vacante, setVacante] = useState<VacanteDetalle | null>(null);
  const [loadingVacante, setLoadingVacante] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [motivacion, setMotivacion] = useState('');
  const [portafolio, setPortafolio] = useState('');
  const [disponibilidad, setDisponibilidad] = useState('6 horas a la semana');

  const [cvPerfil, setCvPerfil] = useState<SavedCV | null>(null);
  const [opcionCV, setOpcionCV] = useState<'perfil' | 'nuevo'>('nuevo');
  const [cvNuevoNombre, setCvNuevoNombre] = useState<string>('');
  const [cvNuevoArchivo, setCvNuevoArchivo] = useState<File | null>(null);
  const [errorCV, setErrorCV] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [postulado, setPostulado] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function loadVacante() {
      setLoadingVacante(true);
      setNotFound(false);

      try {
        const res = await fetch(`/api/vacancies?id=${encodeURIComponent(id)}`);
        if (!res.ok) {
          if (active) {
            setVacante(null);
            setNotFound(true);
          }
          return;
        }

        const raw = await res.json();
        const item = raw?.data ?? raw;

        if (!item || !item.id) {
          if (active) {
            setVacante(null);
            setNotFound(true);
          }
          return;
        }

        const projectId = String(item.project_id ?? item.projectId ?? '');
        let projectTitle = String(
          item.project?.title ??
            item.project_title ??
            item.proyecto ??
            (projectId ? `Proyecto #${projectId}` : 'Proyecto Sinergy Lab')
        );
        let leaderName = String(
          item.leader_name ??
            item.lider ??
            item.project?.leader_name ??
            'Líder de Proyecto'
        );

        if (projectId) {
          try {
            const projRes = await fetch(
              `/api/projects?id=${encodeURIComponent(projectId)}`
            );
            if (projRes.ok) {
              const projRaw = await projRes.json();
              const proj = projRaw?.data ?? projRaw;
              if (proj?.title) projectTitle = String(proj.title);
              if (proj?.leader_name) leaderName = String(proj.leader_name);
            }
          } catch {
            // Mantiene el título base si la consulta auxiliar de proyecto falla
          }
        }

        const hours =
          item.hours_per_week ?? item.weekly_hours ?? item.dedicacion;
        const dedicacionLabel =
          typeof hours === 'number'
            ? `${hours} hrs / semana`
            : String(hours || 'Horario flexible');

        if (active) {
          setVacante({
            id: String(item.id),
            rol: String(item.role_name ?? item.title ?? item.rol ?? 'Vacante'),
            proyectoId: projectId,
            proyecto: projectTitle,
            lider: leaderName,
            area: String(item.area ?? item.category ?? 'Colaboración'),
            modalidad: String(item.modality ?? item.modalidad ?? 'Híbrido • Campus ITESO'),
            dedicacion: dedicacionLabel,
            estado: String(item.status ?? item.estado ?? 'ABIERTA').toUpperCase(),
            descripcion: String(
              item.description ??
                item.descripcion ??
                'Vacante disponible para colaborar dentro del equipo de Sinergy Lab.'
            ),
            responsabilidades: normalizeList(
              item.responsibilities ?? item.responsabilidades,
              [
                'Colaborar activamente con el equipo en los entregables del proyecto.',
                'Participar en las reuniones de seguimiento semanales.',
              ]
            ),
            requisitos: normalizeList(
              item.requirements ?? item.skills ?? item.requisitos,
              ['Trabajo en equipo', 'Compromiso semanal']
            ),
          });
        }
      } catch {
        if (active) {
          setVacante(null);
          setNotFound(true);
        }
      } finally {
        if (active) {
          setLoadingVacante(false);
        }
      }
    }

    void loadVacante();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;

    async function syncProfileCv() {
      await Promise.resolve();
      if (!active) return;

      if (user?.cv_storage_path) {
        const rawPath = user.cv_storage_path;
        const publicUrl =
          rawPath.startsWith('http://') || rawPath.startsWith('https://')
            ? rawPath
            : supabase.storage.from('cvs').getPublicUrl(rawPath).data.publicUrl;
        const nombre = rawPath.split('/').pop() || 'CV_Perfil.pdf';

        setCvPerfil({ nombre, url: publicUrl });
        setOpcionCV('perfil');
        return;
      }

      const raw = localStorage.getItem('synergylab_profile_cv');
      if (!raw) return;
      try {
        const parsed: SavedCV = JSON.parse(raw);
        if (parsed?.nombre) {
          setCvPerfil(parsed);
          setOpcionCV('perfil');
        }
      } catch {
        setCvPerfil(null);
      }
    }

    void syncProfileCv();
    return () => {
      active = false;
    };
  }, [user, supabase]);

  const handleArchivoNuevo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCvNuevoNombre(file.name);
      setCvNuevoArchivo(file);
      setErrorCV('');
    }
  };

  const cvFinalNombre =
    opcionCV === 'perfil' ? (cvPerfil?.nombre ?? '') : cvNuevoNombre;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!motivacion.trim() || !vacante) return;

    if (!cvFinalNombre) {
      setErrorCV('Por favor selecciona el CV de tu perfil o sube un archivo.');
      return;
    }

    setErrorCV('');
    setSubmitting(true);

    try {
      let cvStorageUrl = opcionCV === 'perfil' ? (cvPerfil?.url ?? '') : '';

      if (opcionCV === 'nuevo' && cvNuevoArchivo && user) {
        const safeFileName = cvNuevoArchivo.name
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-zA-Z0-9._-]/g, '_');

        const uploadPath = `${user.id}/app-${id}-${Date.now()}-${safeFileName}`;
        const { error: upErr } = await supabase.storage
          .from('cvs')
          .upload(uploadPath, cvNuevoArchivo, {
            contentType: cvNuevoArchivo.type || 'application/pdf',
            upsert: true,
          });

        if (!upErr) {
          cvStorageUrl = supabase.storage
            .from('cvs')
            .getPublicUrl(uploadPath).data.publicUrl;
        }
      }

      const fullMessage = [
        motivacion.trim(),
        disponibilidad.trim() ? `Disponibilidad: ${disponibilidad.trim()}` : '',
        portafolio.trim() ? `Portafolio: ${portafolio.trim()}` : '',
        cvStorageUrl
          ? `CV: ${cvStorageUrl}`
          : cvFinalNombre
            ? `CV adjunto: ${cvFinalNombre}`
            : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      if (user) {
        const appRes = await fetch('/api/applications', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body: JSON.stringify({
            vacancyId: Number(id),
            applicantId: user.id,
            message: fullMessage,
          }),
        });

        if (!appRes.ok) {
          const errData = await appRes.json().catch(() => null);
          setErrorCV(
            errData?.message || 'No se pudo registrar tu postulación en el servidor.'
          );
          setSubmitting(false);
          return;
        }
      }

      setPostulado(true);
    } catch {
      setErrorCV('Ocurrió un error de conexión al enviar tu postulación.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingVacante) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-20 text-indigo-300 text-sm">
        Cargando detalles de la vacante...
      </div>
    );
  }

  if (notFound || !vacante) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-16 pb-20 text-center flex flex-col items-center gap-4">
        <h1 className="text-3xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
          Vacante no encontrada
        </h1>
        <p className="text-amber-50/75 text-sm">
          No encontramos la vacante solicitada en la base de datos.
        </p>
        <Button href="/vacantes" variant="primary" size="md">
          Volver a Vacantes
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16 sm:pb-20 flex flex-col gap-8">
      <div>
        <Button href="/vacantes" variant="ghost" size="sm" className="-ml-3">
          ← Volver a Vacantes
        </Button>
      </div>

      {/* DETALLE DE LA VACANTE */}
      <section className="p-6 sm:p-10 bg-[#09064a] rounded-3xl border border-indigo-300/25 flex flex-col gap-6 shadow-xl">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-3 py-1 bg-[#130e66] rounded-full text-indigo-300 text-xs font-semibold uppercase tracking-wide">
              {vacante.area}
            </span>
            <StatusBadge status={vacante.estado} />
          </div>
          <span className="text-amber-50/70 text-xs sm:text-sm">
            {vacante.modalidad} • {vacante.dedicacion}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-3xl sm:text-5xl font-normal font-['Lalezar'] uppercase leading-[1.08] tracking-wider text-amber-50">
            {vacante.rol}
          </h1>
          <p className="text-indigo-300 text-sm sm:text-base font-medium">
            Proyecto: {vacante.proyecto} • Líder: {vacante.lider}
          </p>
        </div>

        <p className="text-amber-50/80 text-sm sm:text-base leading-relaxed">
          {vacante.descripcion}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-indigo-300/20">
          <div className="flex flex-col gap-3">
            <h2 className="text-amber-50 text-base font-bold font-['Jost']">
              Responsabilidades
            </h2>
            <ul className="flex flex-col gap-2">
              {vacante.responsabilidades.map((resp, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-amber-50/75 text-sm"
                >
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
                  <span>{resp}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="text-amber-50 text-base font-bold font-['Jost']">
              Requisitos y Habilidades
            </h2>
            <div className="flex items-center gap-2 flex-wrap">
              {vacante.requisitos.map((req) => (
                <span
                  key={req}
                  className="px-3.5 py-1.5 bg-[#130e66] rounded-full text-indigo-300 text-xs font-medium"
                >
                  {req}
                </span>
              ))}
            </div>
            {vacante.proyectoId && (
              <div className="pt-2">
                <Button
                  href={`/proyectos/${vacante.proyectoId}`}
                  variant="secondary"
                  size="sm"
                >
                  Ver Detalle del Proyecto
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FORMULARIO DE POSTULACIÓN */}
      <section
        id="postular"
        className="p-6 sm:p-8 bg-[#09064a] rounded-3xl border border-purple-500/35 flex flex-col gap-6 shadow-lg"
      >
        {postulado ? (
          <div className="py-6 text-center flex flex-col items-center gap-4">
            <StatusBadge status="PENDIENTE" />
            <h2 className="text-2xl sm:text-3xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
              ¡Postulación Enviada!
            </h2>
            <p className="text-amber-50/80 text-sm sm:text-base max-w-md">
              Tu solicitud para{' '}
              <strong className="text-amber-50">{vacante.rol}</strong> con el
              archivo{' '}
              <strong className="text-indigo-300">{cvFinalNombre}</strong> fue
              enviada a {vacante.lider}.
            </p>
            <div className="flex gap-3 pt-2 flex-wrap justify-center">
              <Button href="/vacantes" variant="secondary">
                Explorar más vacantes
              </Button>
              <Button href="/perfil" variant="primary">
                Ver en Mi Perfil
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl sm:text-3xl font-['Lalezar'] uppercase tracking-wider">
                <span className="text-amber-50">POSTULARME A ESTA </span>
                <span className="text-indigo-300">VACANTE</span>
              </h2>
              <p className="text-amber-50/70 text-sm">
                Cuéntale al líder del proyecto por qué te interesa este rol y
                adjunta tu currículum.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* SELECCIÓN DE CV */}
              <div className="flex flex-col gap-3">
                <span className="text-amber-50 text-sm font-semibold">
                  Currículum (CV) *
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setOpcionCV('perfil');
                      setErrorCV('');
                    }}
                    className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col gap-1 ${
                      opcionCV === 'perfil'
                        ? 'bg-[#130e66] border-purple-500 shadow-md shadow-purple-900/20'
                        : 'bg-[#130e66]/40 border-indigo-300/20 hover:border-indigo-300/40'
                    }`}
                  >
                    <span className="text-amber-50 text-sm font-semibold">
                      Usar CV de mi perfil
                    </span>
                    {cvPerfil ? (
                      <span className="text-indigo-300 text-xs truncate">
                        ✓ {cvPerfil.nombre}
                      </span>
                    ) : (
                      <span className="text-amber-50/55 text-xs">
                        Aún no tienes un CV guardado
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOpcionCV('nuevo');
                      setErrorCV('');
                    }}
                    className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col gap-1 ${
                      opcionCV === 'nuevo'
                        ? 'bg-[#130e66] border-purple-500 shadow-md shadow-purple-900/20'
                        : 'bg-[#130e66]/40 border-indigo-300/20 hover:border-indigo-300/40'
                    }`}
                  >
                    <span className="text-amber-50 text-sm font-semibold">
                      Subir un CV diferente
                    </span>
                    <span className="text-amber-50/60 text-xs">
                      Adjuntar archivo solo para esta vacante
                    </span>
                  </button>
                </div>

                {opcionCV === 'perfil' && !cvPerfil && (
                  <div className="p-3.5 bg-[#130e66]/60 rounded-xl border border-amber-400/30 flex items-center justify-between gap-3 flex-wrap text-xs">
                    <span className="text-amber-50/80">
                      No tienes un CV guardado en tu perfil todavía.
                    </span>
                    <div className="flex items-center gap-3">
                      <Button
                        href="/perfil/editar#cv"
                        variant="ghost"
                        size="sm"
                      >
                        Subir en Mi Perfil
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setOpcionCV('nuevo');
                          setErrorCV('');
                        }}
                      >
                        Adjuntar aquí →
                      </Button>
                    </div>
                  </div>
                )}

                {opcionCV === 'nuevo' && (
                  <div className="p-4 bg-[#130e66]/70 rounded-xl border border-dashed border-indigo-300/35 flex items-center justify-between gap-3">
                    <span className="text-amber-50/85 text-xs sm:text-sm truncate">
                      {cvNuevoNombre
                        ? `Archivo seleccionado: ${cvNuevoNombre}`
                        : 'Seleccionar archivo PDF, DOC o DOCX...'}
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleArchivoNuevo}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Examinar
                    </Button>
                  </div>
                )}

                {errorCV && (
                  <p className="text-rose-300 text-xs font-medium">{errorCV}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="vacancy-motivation"
                  className="text-amber-50 text-sm font-semibold"
                >
                  ¿Por qué te interesa unirte? *
                </label>
                <textarea
                  id="vacancy-motivation"
                  required
                  rows={4}
                  value={motivacion}
                  onChange={(e) => setMotivacion(e.target.value)}
                  placeholder="Describe tu experiencia previa, materias relevantes o lo que te gustaría aprender..."
                  className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="vacancy-portfolio"
                    className="text-amber-50 text-sm font-semibold"
                  >
                    Enlace a GitHub / Portafolio / LinkedIn
                  </label>
                  <input
                    id="vacancy-portfolio"
                    type="url"
                    value={portafolio}
                    onChange={(e) => setPortafolio(e.target.value)}
                    placeholder="https://github.com/tu-usuario"
                    className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/45 text-sm focus:outline-none focus:border-purple-500 transition"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="vacancy-availability"
                    className="text-amber-50 text-sm font-semibold"
                  >
                    Disponibilidad Semanal
                  </label>
                  <input
                    id="vacancy-availability"
                    type="text"
                    value={disponibilidad}
                    onChange={(e) => setDisponibilidad(e.target.value)}
                    className="w-full px-4 py-3 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500 transition"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitting}
                >
                  {submitting ? 'Enviando...' : 'Enviar Postulación'}
                </Button>
              </div>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

export default function DetalleVacantePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 text-amber-50/70 text-sm">
          Cargando vacante...
        </div>
      }
    >
      <DetalleVacanteContent />
    </Suspense>
  );
}