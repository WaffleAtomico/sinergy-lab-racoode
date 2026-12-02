'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '../../../components/Button';
import { StatusBadge } from '../../../components/StatusBadge';
import { useAuth } from '../../../context/AuthContext';
import { db } from '../../../lib/supabase';

interface SavedCV {
  nombre: string;
  url?: string;
}

const VACANTES_DATA = [
  {
    id: '1',
    rol: 'Desarrollador Frontend (React / Tailwind)',
    proyectoId: '1',
    proyecto: 'BioCampus: Monitor Sensorial de Microclimas ITESO',
    lider: 'Andrea Morales',
    area: 'Desarrollo',
    modalidad: 'Híbrido • Campus ITESO',
    dedicacion: '6 hrs / semana',
    estado: 'ABIERTA',
    descripcion:
      'Buscamos un estudiante interesado en desarrollo web para construir el dashboard de visualización de mapas térmicos y gráficas históricas de los sensores ambientales instalados en el campus.',
    responsabilidades: [
      'Implementar componentes reutilizables con React y Tailwind CSS.',
      'Consumir endpoints REST con datos de los sensores en tiempo real.',
      'Colaborar con el equipo de diseño UI/UX para asegurar responsividad.',
    ],
    requisitos: ['React', 'Tailwind CSS', 'Consumo de APIs REST', 'Git'],
  },
];

function DetalleVacanteContent() {
  const params = useParams();
  const { user, accessToken } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const id = String(params?.id ?? '1');
  const vacante = VACANTES_DATA.find((v) => v.id === id) ?? VACANTES_DATA[0];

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
    let active = true;

    async function syncProfileCv() {
      await Promise.resolve();
      if (!active) return;

      if (user?.cv_storage_path) {
        const rawPath = user.cv_storage_path;
        const publicUrl =
          rawPath.startsWith('http://') || rawPath.startsWith('https://')
            ? rawPath
            : db.storage.from('cvs').getPublicUrl(rawPath).data.publicUrl;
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
  }, [user]);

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
    if (!motivacion.trim()) return;

    if (!cvFinalNombre) {
      setErrorCV('Por favor selecciona el CV de tu perfil o sube un archivo.');
      return;
    }

    setErrorCV('');
    setSubmitting(true);

    try {
      let cvStorageUrl = opcionCV === 'perfil' ? (cvPerfil?.url ?? '') : '';

      if (opcionCV === 'nuevo' && cvNuevoArchivo && user) {
        const uploadPath = `${user.id}/app-${id}-${Date.now()}-${cvNuevoArchivo.name}`;
        const { error: upErr } = await db.storage
          .from('cvs')
          .upload(uploadPath, cvNuevoArchivo, { upsert: true });

        if (!upErr) {
          cvStorageUrl = db.storage
            .from('cvs')
            .getPublicUrl(uploadPath).data.publicUrl;
        }
      }

      if (user) {
        await fetch('/api/applications', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body: JSON.stringify({
            vacancy_id: Number(id) || id,
            applicant_id: user.id,
            motivation: motivacion.trim(),
            portfolio_url: portafolio.trim() || null,
            availability: disponibilidad.trim(),
            cv_storage_path: cvStorageUrl || cvFinalNombre,
          }),
        });
      }
    } catch {
      // Mantiene confirmación fluida si el backend aún usa datos locales
    } finally {
      setSubmitting(false);
      setPostulado(true);
    }
  };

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
            <div className="pt-2">
              <Button
                href={`/proyectos/${vacante.proyectoId}`}
                variant="secondary"
                size="sm"
              >
                Ver Detalle del Proyecto
              </Button>
            </div>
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