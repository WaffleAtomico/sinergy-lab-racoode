'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Button } from '../../components/Button';
import { StatusBadge } from '../../components/StatusBadge';
import { ProjectCard } from '../../components/ProjectCard';
import { useAuth } from '../../context/AuthContext';
import { createClient } from '../../lib/supabase/client';
import Image from 'next/image';

const supabase = createClient();
interface CareerOption {
  id: number;
  name: string;
}

interface SkillItem {
  id: number;
  name: string;
}

interface UserProjectItem {
  id: string | number;
  titulo: string;
  descripcion: string;
  estado: string;
  tags: string[];
  vacantes: number;
  lider?: string;
}

interface UserApplicationItem {
  id: string | number;
  vacancy_id: string | number;
  rol: string;
  proyecto: string;
  estado: string;
  applied_at: string;
  cv_url?: string | null;
}

interface UserNotificationItem {
  id: string | number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

type ProfileTab = 'resumen' | 'postulaciones' | 'notificaciones' | 'config';

function resolveFileUrl(
  pathOrUrl: string | null | undefined,
  bucket: 'avatars' | 'cvs'
): string {
  if (!pathOrUrl) return '';
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  const { data } = supabase.storage.from(bucket).getPublicUrl(pathOrUrl);
  return data.publicUrl;
}

export default function PerfilPage() {
  const { user, isLoading, updateProfile } = useAuth();
  const cvInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<ProfileTab>('resumen');
  const [careerName, setCareerName] = useState<string>(
    'Ingeniería / Carrera ITESO'
  );
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [projects, setProjects] = useState<UserProjectItem[]>([]);
  const [applications, setApplications] = useState<UserApplicationItem[]>([]);
  const [notifications, setNotifications] = useState<UserNotificationItem[]>([]);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState<boolean>(true);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function loadProfileData() {
      const currentUser = user!;

      try {
        const [careersRes, skillsRes, membersRes, appsRes, notifRes] =
          await Promise.all([
            fetch('/api/careers'),
            fetch(`/api/skills?user_id=${encodeURIComponent(currentUser.id)}`),
            fetch(
              `/api/project-members?user_id=${encodeURIComponent(currentUser.id)}`
            ),
            fetch(
              `/api/applications?applicant_id=${encodeURIComponent(currentUser.id)}`
            ),
            fetch(
              `/api/notifications?user_id=${encodeURIComponent(currentUser.id)}`
            ),
          ]);

        if (!active) return;

        if (careersRes.ok) {
          const careersData = await careersRes.json();
          const list: CareerOption[] = Array.isArray(careersData)
            ? careersData
            : (careersData?.data ?? []);
          const found = list.find(
            (c) => Number(c.id) === Number(currentUser.career_id)
          );
          if (found?.name) setCareerName(found.name);
        }

        if (skillsRes.ok) {
          const skillsData = await skillsRes.json();
          const list = Array.isArray(skillsData)
            ? skillsData
            : (skillsData?.data ?? []);
          if (Array.isArray(list)) {
            setSkills(
              list.map((s: Record<string, unknown>, idx: number) => ({
                id: Number(s.id ?? idx),
                name: String(s.name ?? s),
              }))
            );
          }
        }

        if (membersRes.ok) {
          const memData = await membersRes.json();
          const list = Array.isArray(memData) ? memData : (memData?.data ?? []);
          if (Array.isArray(list)) {
            setProjects(
              list.map((m: Record<string, unknown>) => {
                const proj = (m.project as Record<string, unknown>) ?? m;
                return {
                  id: String(proj.id ?? m.project_id ?? ''),
                  titulo: String(
                    proj.title ?? proj.titulo ?? 'Proyecto Sinergy Lab'
                  ),
                  descripcion: String(
                    proj.description ?? proj.descripcion ?? ''
                  ),
                  estado: String(proj.status ?? proj.estado ?? 'EN DESARROLLO'),
                  tags: Array.isArray(proj.tags)
                    ? proj.tags.map(String)
                    : ['Colaboración'],
                  vacantes: Number(proj.open_vacancies ?? proj.vacantes ?? 0),
                  lider: proj.leader_name
                    ? String(proj.leader_name)
                    : undefined,
                };
              })
            );
          }
        }

        if (appsRes.ok) {
          const appsData = await appsRes.json();
          const list = Array.isArray(appsData)
            ? appsData
            : (appsData?.data ?? []);
          if (Array.isArray(list)) {
            setApplications(
              list.map((a: Record<string, unknown>) => {
                const vac = (a.vacancy as Record<string, unknown>) ?? {};
                const rawCv =
                  (a.cv_storage_path as string | undefined) ??
                  (a.cv_url as string | undefined) ??
                  null;
                return {
                  id: String(a.id ?? ''),
                  vacancy_id: String(a.vacancy_id ?? vac.id ?? ''),
                  rol: String(
                    vac.role_name ?? a.role_name ?? a.rol ?? 'Vacante'
                  ),
                  proyecto: String(
                    vac.project_title ??
                      a.project_title ??
                      a.proyecto ??
                      'Proyecto'
                  ),
                  estado: String(a.status ?? a.estado ?? 'PENDIENTE'),
                  applied_at: String(
                    a.applied_at ?? a.created_at ?? new Date().toISOString()
                  ),
                  cv_url: rawCv ? resolveFileUrl(rawCv, 'cvs') : null,
                };
              })
            );
          }
        }

        if (notifRes.ok) {
          const notifData = await notifRes.json();
          const list = Array.isArray(notifData)
            ? notifData
            : (notifData?.data ?? []);
          if (Array.isArray(list)) {
            setNotifications(
              list.map((n: Record<string, unknown>) => ({
                id: String(n.id ?? ''),
                title: String(n.title ?? 'Actualización en Sinergy Lab'),
                message: String(n.message ?? n.content ?? ''),
                is_read: Boolean(n.is_read ?? n.read ?? false),
                created_at: String(n.created_at ?? new Date().toISOString()),
              }))
            );
          }
        }
      } catch {
        // Mantiene estado seguro si alguna API aún no tiene registros
      }
    }

    void loadProfileData();
    return () => {
      active = false;
    };
  }, [user]);

  async function handleQuickCvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (file.type !== 'application/pdf') {
      setFeedbackMsg('Por favor selecciona un archivo en formato PDF.');
      return;
    }

    setUploadingCv(true);
    setFeedbackMsg(null);

    try {
      const filePath = `${user.id}/cv-${Date.now()}.pdf`;
      const { error: uploadError } = await supabase.storage
        .from('cvs')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        setFeedbackMsg(
          'No se pudo subir el PDF a Storage. Puedes pegar un enlace directo en "Editar Perfil".'
        );
        return;
      }

      const publicUrl = resolveFileUrl(filePath, 'cvs');
      const res = await updateProfile({ cv_storage_path: publicUrl });

      if (!res.ok) {
        setFeedbackMsg(res.error ?? 'No se pudo guardar el CV en tu perfil.');
        return;
      }

      localStorage.setItem(
        'synergylab_profile_cv',
        JSON.stringify({ nombre: file.name, url: publicUrl })
      );
      setFeedbackMsg('CV actualizado y listo para tus próximas postulaciones.');
    } catch {
      setFeedbackMsg('Ocurrió un error al procesar tu CV.');
    } finally {
      setUploadingCv(false);
    }
  }

  async function handleToggleHistory(nextValue: boolean) {
    const res = await updateProfile({ show_project_history: nextValue });
    setFeedbackMsg(
      res.ok
        ? 'Preferencia de visibilidad actualizada.'
        : (res.error ?? 'No se pudo guardar la configuración.')
    );
  }

  async function handleMarkNotificationRead(notifId: string | number) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, is_read: true } : n))
    );
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: notifId, is_read: true }),
      });
    } catch {
      // Actualización optimista local
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center text-indigo-300">
        Cargando perfil del estudiante...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center flex flex-col items-center gap-4">
        <h1 className="text-3xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
          Inicia sesión para ver tu perfil
        </h1>
        <p className="text-amber-50/75 text-sm">
          Necesitas una cuenta activa de Sinergy Lab para administrar tu CV,
          skills y postulaciones.
        </p>
        <div className="flex gap-3">
          <Button href="/login" variant="primary" size="md">
            Iniciar Sesión
          </Button>
          <Button href="/registro" variant="secondary" size="md">
            Crear Cuenta
          </Button>
        </div>
      </div>
    );
  }

  const avatarUrl = resolveFileUrl(user.profile_photo_storage_path, 'avatars');
  const cvUrl = resolveFileUrl(user.cv_storage_path, 'cvs');
  const graduationDisplay = user.expected_graduation_date
    ? user.expected_graduation_date.slice(0, 7)
    : 'Por definir';

  const initials = user.full_name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-20 flex flex-col gap-8">
      {feedbackMsg && (
        <div className="p-4 rounded-2xl bg-[#130e66] border border-indigo-300/30 text-amber-50 text-sm flex items-center justify-between gap-4">
          <span>{feedbackMsg}</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setFeedbackMsg(null)}
          >
            Cerrar
          </Button>
        </div>
      )}

      {/* TARJETA PRINCIPAL DE PERFIL DEL ESTUDIANTE */}
        <section className="p-6 sm:p-10 bg-[#09064a] rounded-3xl border border-indigo-300/25 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-[#130e66] border-2 border-purple-500/60 overflow-hidden flex items-center justify-center shrink-0">
            {avatarUrl ? (
                <Image
                    src={avatarUrl}
                    alt={`Foto de ${user.full_name}`}
                    width={112}
                    height={112}
                    unoptimized
                    className="w-full h-full object-cover"
                    />
            ) : (
                <span className="font-['Lalezar'] text-4xl text-indigo-300 tracking-wider">
                {initials || 'SL'}
                </span>
            )}
            </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl sm:text-4xl font-normal font-['Lalezar'] uppercase tracking-wider text-amber-50">
                {user.full_name}
              </h1>
              <StatusBadge
                status={user.role === 'admin' ? 'COORDINADOR' : 'ESTUDIANTE'}
              />
            </div>

            <p className="text-indigo-300 text-sm sm:text-base font-medium">
              {careerName} • Semestre {user.semester}
            </p>

            <div className="flex items-center gap-4 flex-wrap text-xs sm:text-sm text-amber-50/75 pt-1">
              <span>{user.email}</span>
              <span>•</span>
              <span>
                Graduación aprox.:{' '}
                <strong className="text-amber-50">{graduationDisplay}</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button href="/perfil/editar" variant="primary" size="md">
            Editar Perfil
          </Button>
          <Button href="/vacantes" variant="secondary" size="md">
            Explorar Vacantes
          </Button>
        </div>
      </section>

      {/* NAVEGACIÓN DE SECCIONES DEL PERFIL */}
      <nav
        aria-label="Secciones del perfil"
        className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-indigo-300/20"
      >
        {(
          [
            { id: 'resumen', label: 'Perfil, Skills y CV' },
            {
              id: 'postulaciones',
              label: `Mis Postulaciones (${applications.length})`,
            },
            {
              id: 'notificaciones',
              label: `Notificaciones${unreadCount > 0 ? ` (${unreadCount})` : ''}`,
            },
            { id: 'config', label: 'Configuración' },
          ] as Array<{ id: ProfileTab; label: string }>
        ).map((tab) => (
          <Button
            key={tab.id}
            type="button"
            variant={activeTab === tab.id ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab(tab.id)}
            className="whitespace-nowrap"
          >
            {tab.label}
          </Button>
        ))}
      </nav>

      {/* PESTAÑA 1: SKILLS, CV E HISTORIAL DE PROYECTOS */}
      {activeTab === 'resumen' && (
        <div className="flex flex-col gap-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Skills */}
            <section className="p-6 sm:p-8 bg-[#09064a] rounded-3xl border border-indigo-300/25 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-2xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
                    Mis Skills
                  </h2>
                  <Button href="/perfil/editar#skills" variant="ghost" size="sm">
                    + Gestionar skills
                  </Button>
                </div>

                <p className="text-amber-50/70 text-sm">
                  Habilidades técnicas y herramientas visibles para líderes de
                  proyecto al revisar tus postulaciones.
                </p>

                {skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {skills.map((skill) => (
                      <span
                        key={skill.id}
                        className="px-3 py-1.5 rounded-xl bg-[#130e66] border border-indigo-300/30 text-indigo-300 text-xs font-medium"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#130e66]/60 border border-dashed border-indigo-300/25 text-sm text-amber-50/70">
                    Aún no has agregado skills a tu perfil. Añádelas en{' '}
                    <Link
                      href="/perfil/editar#skills"
                      className="text-indigo-300 underline"
                    >
                      Editar Perfil
                    </Link>
                    .
                  </div>
                )}
              </div>
            </section>

            {/* CV */}
            <section className="p-6 sm:p-8 bg-[#09064a] rounded-3xl border border-indigo-300/25 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-2xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
                    Currículum Vitae (CV)
                  </h2>
                  <StatusBadge
                    status={cvUrl ? 'CV CARGADO' : 'PENDIENTE DE CV'}
                  />
                </div>

                <p className="text-amber-50/70 text-sm">
                  Tu CV guardado se vincula automáticamente cuando te postulas a
                  una vacante en Sinergy Lab.
                </p>

                {cvUrl ? (
                  <div className="p-4 rounded-2xl bg-[#130e66] border border-emerald-400/30 flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex flex-col">
                      <span className="text-amber-50 text-sm font-semibold">
                        CV listo para postulaciones
                      </span>
                      <span className="text-indigo-300 text-xs truncate max-w-xs">
                        {cvUrl}
                      </span>
                    </div>
                    <a
                      href={cvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-amber-50 text-xs font-semibold transition"
                    >
                      Ver / Descargar CV
                    </a>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#130e66]/60 border border-dashed border-amber-400/30 text-sm text-amber-50/75">
                    No tienes un CV guardado todavía. Sube un archivo PDF o
                    agrega el enlace en Editar Perfil.
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <input
                  ref={cvInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={handleQuickCvUpload}
                  disabled={uploadingCv}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={uploadingCv}
                  onClick={() => cvInputRef.current?.click()}
                >
                  {uploadingCv ? 'Subiendo PDF...' : 'Subir CV (PDF)'}
                </Button>
                <Button href="/perfil/editar#cv" variant="ghost" size="sm">
                  O pegar enlace externo →
                </Button>
              </div>
            </section>
          </div>

          {/* Historial de proyectos */}
          <section className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex flex-col gap-1">
                <h2 className="text-2xl sm:text-3xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
                  Historial de Proyectos
                </h2>
                <p className="text-amber-50/70 text-sm">
                  Visibilidad actual:{' '}
                  <strong className="text-indigo-300">
                    {user.show_project_history
                      ? 'Público en tu perfil'
                      : 'Oculto para otros usuarios'}
                  </strong>
                </p>
              </div>

              <Button href="/mis-proyectos" variant="secondary" size="sm">
                Gestionar Mis Proyectos →
              </Button>
            </div>

            {projects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((proj) => (
                  <ProjectCard
                    key={proj.id}
                    id={proj.id}
                    titulo={proj.titulo}
                    descripcion={proj.descripcion}
                    estado={proj.estado}
                    tags={proj.tags}
                    vacantes={proj.vacantes}
                    lider={proj.lider}
                  />
                ))}
              </div>
            ) : (
              <div className="p-8 bg-[#09064a] rounded-3xl border border-indigo-300/20 text-center flex flex-col items-center gap-3">
                <p className="text-amber-50/80 text-sm">
                  Aún no participas en ningún proyecto registrado.
                </p>
                <Button href="/proyectos" variant="primary" size="sm">
                  Explorar Proyectos Disponibles
                </Button>
              </div>
            )}
          </section>
        </div>
      )}

      {/* PESTAÑA 2: MIS POSTULACIONES */}
      {activeTab === 'postulaciones' && (
        <section className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-2xl sm:text-3xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
                Mis Postulaciones
              </h2>
              <p className="text-amber-50/70 text-sm">
                Seguimiento de vacantes solicitadas y el CV enviado en cada una.
              </p>
            </div>
            <Button href="/vacantes" variant="primary" size="sm">
              Buscar más vacantes
            </Button>
          </div>

          {applications.length > 0 ? (
            <div className="flex flex-col gap-4">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="p-6 bg-[#09064a] rounded-2xl border border-indigo-300/25 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="text-lg font-bold text-amber-50">
                        {app.rol}
                      </h3>
                      <StatusBadge status={app.estado} />
                    </div>
                    <p className="text-indigo-300 text-sm">{app.proyecto}</p>
                    <span className="text-xs text-amber-50/60">
                      Postulado el{' '}
                      {new Date(app.applied_at).toLocaleDateString('es-MX')}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    {app.cv_url ? (
                      <a
                        href={app.cv_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-[#130e66] border border-indigo-300/30 text-indigo-300 hover:text-amber-50 text-xs font-semibold"
                      >
                        CV enviado ↗
                      </a>
                    ) : (
                      <span className="text-xs text-amber-50/50">
                        Sin CV adjunto
                      </span>
                    )}

                    {app.vacancy_id && (
                      <Button
                        href={`/vacantes/${app.vacancy_id}`}
                        variant="secondary"
                        size="sm"
                      >
                        Ver vacante
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-10 bg-[#09064a] rounded-3xl border border-indigo-300/20 text-center flex flex-col items-center gap-4">
              <p className="text-amber-50/80 text-sm">
                Todavía no te has postulado a ninguna vacante.
              </p>
              <Button href="/vacantes" variant="primary" size="md">
                Explorar Vacantes Abiertas
              </Button>
            </div>
          )}
        </section>
      )}

      {/* PESTAÑA 3: NOTIFICACIONES */}
      {activeTab === 'notificaciones' && (
        <section className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-2xl sm:text-3xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
                Notificaciones Recientes
              </h2>
              <p className="text-amber-50/70 text-sm">
                Respuestas a tus postulaciones y avisos de tus equipos.
              </p>
            </div>
            <Button href="/notificaciones" variant="secondary" size="sm">
              Abrir centro de notificaciones →
            </Button>
          </div>

          {notifications.length > 0 ? (
            <div className="flex flex-col gap-3">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-5 rounded-2xl border flex items-start justify-between gap-4 ${
                    notif.is_read
                      ? 'bg-[#09064a]/70 border-indigo-300/15'
                      : 'bg-[#130e66] border-purple-500/50'
                  }`}
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      {!notif.is_read && (
                        <span className="w-2 h-2 rounded-full bg-purple-400" />
                      )}
                      <h3 className="text-amber-50 font-semibold text-sm sm:text-base">
                        {notif.title}
                      </h3>
                    </div>
                    <p className="text-amber-50/75 text-sm">{notif.message}</p>
                    <span className="text-xs text-indigo-300/80">
                      {new Date(notif.created_at).toLocaleDateString('es-MX')}
                    </span>
                  </div>

                  {!notif.is_read && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleMarkNotificationRead(notif.id)}
                    >
                      Marcar leída
                    </Button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 bg-[#09064a] rounded-3xl border border-indigo-300/20 text-center text-amber-50/75 text-sm">
              No tienes notificaciones pendientes por el momento.
            </div>
          )}
        </section>
      )}

      {/* PESTAÑA 4: CONFIGURACIÓN */}
      {activeTab === 'config' && (
        <section className="p-6 sm:p-8 bg-[#09064a] rounded-3xl border border-indigo-300/25 flex flex-col gap-6 max-w-3xl">
          <div>
            <h2 className="text-2xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
              Configuración de Cuenta y Privacidad
            </h2>
            <p className="text-amber-50/70 text-sm">
              Controla qué información se muestra a otros miembros de Sinergy
              Lab.
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#130e66] border border-indigo-300/20">
            <div>
              <h3 className="text-amber-50 font-semibold text-sm sm:text-base">
                Mostrar historial de proyectos en mi perfil
              </h3>
              <p className="text-amber-50/70 text-xs sm:text-sm">
                Permite que líderes de proyecto vean tu experiencia previa en
                la plataforma.
              </p>
            </div>
            <input
              type="checkbox"
              checked={user.show_project_history}
              onChange={(e) => handleToggleHistory(e.target.checked)}
              aria-label="Mostrar historial de proyectos en mi perfil"
              className="w-5 h-5 accent-purple-600 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#130e66] border border-indigo-300/20">
            <div>
              <h3 className="text-amber-50 font-semibold text-sm sm:text-base">
                Alertas sobre estado de postulaciones
              </h3>
              <p className="text-amber-50/70 text-xs sm:text-sm">
                Recibir avisos cuando un líder acepte o revise tu solicitud.
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              aria-label="Alertas sobre estado de postulaciones"
              className="w-5 h-5 accent-purple-600 cursor-pointer"
            />
          </div>

          <div className="pt-2 flex items-center justify-between gap-4 flex-wrap">
            <span className="text-xs text-amber-50/60">
              Correo institucional vinculado: {user.email}
            </span>
            <Button href="/perfil/editar" variant="secondary" size="sm">
              Editar datos personales y CV
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}