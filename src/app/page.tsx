'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '../components/Button';
import { ProjectCard } from '../components/ProjectCard';
import { VacancyCard } from '../components/VacancyCard';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

interface FeaturedProject {
  id: number | string;
  titulo: string;
  descripcion: string;
  estado: string;
  tags: string[];
  vacantes: number;
  lider?: string;
}

interface FeaturedVacancy {
  id: number | string;
  rol: string;
  proyecto: string;
  lider: string;
  area: string;
  modalidad: string;
  dedicacion: string;
  descripcion: string;
  requisitos: string[];
  estado?: string;
}

const PROYECTOS_DESTACADOS_FALLBACK: FeaturedProject[] = [
  {
    id: '1',
    titulo: 'BioCampus: Monitor Sensorial de Microclimas ITESO',
    descripcion:
      'Red de sensores IoT y dashboard web para analizar temperatura, humedad y calidad del aire en tiempo real dentro del campus universitario.',
    estado: 'RECLUTANDO',
    tags: ['React', 'IoT', 'Tailwind CSS', 'Node.js'],
    vacantes: 3,
    lider: 'Andrea Morales',
  },
  {
    id: '2',
    titulo: 'RutaVerde: Movilidad Compartida Estudiantil',
    descripcion:
      'Plataforma de carpooling verificado con correo institucional para reducir traslados individuales y emisiones en horas pico.',
    estado: 'EN DESARROLLO',
    tags: ['Next.js', 'TypeScript', 'PostgreSQL', 'Maps API'],
    vacantes: 2,
    lider: 'Carlos Mendoza',
  },
  {
    id: '3',
    titulo: 'AuraLab: Asistente de Accesibilidad Académica',
    descripcion:
      'Herramienta de transcripción y síntesis estructurada de clases presenciales orientada a estudiantes con debilidad auditiva.',
    estado: 'RECLUTANDO',
    tags: ['Python', 'IA / Whisper', 'UI/UX', 'Supabase'],
    vacantes: 2,
    lider: 'Sofía Ramírez',
  },
];

const VACANTES_URGENTES_FALLBACK: FeaturedVacancy[] = [
  {
    id: '1',
    rol: 'Desarrollador Frontend (React / Tailwind)',
    proyecto: 'BioCampus: Monitor Sensorial de Microclimas ITESO',
    lider: 'Andrea Morales',
    area: 'Desarrollo',
    modalidad: 'Híbrido • Campus ITESO',
    dedicacion: '6 hrs / semana',
    estado: 'URGENTE',
    descripcion:
      'Construcción de componentes interactivos para mapas térmicos y gráficas históricas de los sensores ambientales.',
    requisitos: ['React', 'Tailwind CSS', 'APIs REST', 'Git'],
  },
  {
    id: '2',
    rol: 'Diseñador UI/UX & Prototipado',
    proyecto: 'AuraLab: Asistente de Accesibilidad Académica',
    lider: 'Sofía Ramírez',
    area: 'Diseño',
    modalidad: 'Remoto',
    dedicacion: '5 hrs / semana',
    estado: 'URGENTE',
    descripcion:
      'Diseño de flujos accesibles de alto contraste y pruebas de usabilidad con estudiantes en aula.',
    requisitos: ['Figma', 'Accesibilidad WCAG', 'Design Systems'],
  },
];

const PASOS_PLATAFORMA = [
  {
    numero: '01',
    titulo: 'Explora proyectos y vacantes',
    descripcion:
      'Filtra iniciativas activas por área de especialidad, tecnologías, modalidad y horas semanales disponibles.',
  },
  {
    numero: '02',
    titulo: 'Postúlate con tu perfil o CV',
    descripcion:
      'Envía tu motivación, enlace a GitHub o portafolio y adjunta el CV guardado en tu perfil en segundos.',
  },
  {
    numero: '03',
    titulo: 'Colabora y valida tu experiencia',
    descripcion:
      'Intégrate al equipo, registra avances del proyecto y construye un historial verificable dentro de la comunidad.',
  },
];

export default function HomePage() {
  const { user } = useAuth();
  const [proyectos, setProyectos] = useState<FeaturedProject[]>(
    PROYECTOS_DESTACADOS_FALLBACK
  );
  const [vacantes, setVacantes] = useState<FeaturedVacancy[]>(
    VACANTES_URGENTES_FALLBACK
  );

  useEffect(() => {
    let active = true;

    async function loadFeaturedData() {
      try {
        const [projRes, vacRes] = await Promise.all([
          fetch('/api/projects?limit=3'),
          fetch('/api/vacancies?limit=2'),
        ]);

        if (!active) return;

        if (projRes.ok) {
          const projData = await projRes.json();
          const list = Array.isArray(projData) ? projData : projData?.data;
          if (Array.isArray(list) && list.length > 0) {
            setProyectos(
              list.slice(0, 3).map((item: Record<string, unknown>) => ({
                id: String(item.id ?? ''),
                titulo: String(item.title ?? item.titulo ?? 'Proyecto'),
                descripcion: String(
                  item.description ?? item.descripcion ?? ''
                ),
                estado: String(item.status ?? item.estado ?? 'RECLUTANDO'),
                tags: Array.isArray(item.tags)
                  ? item.tags.map(String)
                  : ['Sinergy Lab'],
                vacantes: Number(item.open_vacancies ?? item.vacantes ?? 1),
                lider: item.leader_name ? String(item.leader_name) : undefined,
              }))
            );
          }
        }

        if (vacRes.ok) {
          const vacData = await vacRes.json();
          const list = Array.isArray(vacData) ? vacData : vacData?.data;
          if (Array.isArray(list) && list.length > 0) {
            setVacantes(
              list.slice(0, 2).map((item: Record<string, unknown>) => ({
                id: String(item.id ?? ''),
                rol: String(item.role_name ?? item.rol ?? 'Vacante'),
                proyecto: String(
                  item.project_title ?? item.proyecto ?? 'Proyecto Sinergy Lab'
                ),
                lider: String(item.leader_name ?? item.lider ?? 'Equipo'),
                area: String(item.area ?? 'General'),
                modalidad: String(item.modality ?? item.modalidad ?? 'Híbrido'),
                dedicacion: String(
                  item.dedication ?? item.dedicacion ?? '6 hrs / semana'
                ),
                descripcion: String(
                  item.description ?? item.descripcion ?? ''
                ),
                requisitos: Array.isArray(item.requirements)
                  ? item.requirements.map(String)
                  : ['Trabajo en equipo'],
                estado: String(item.status ?? item.estado ?? 'URGENTE'),
              }))
            );
          }
        }
      } catch {
        // Mantiene los datos iniciales si la API aún no tiene registros
      }
    }

    void loadFeaturedData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-14 pb-20 flex flex-col gap-16 sm:gap-24">
      {/* 1. HERO: PRESENTACIÓN BREVE Y NAVEGACIÓN PRINCIPAL */}
      <section className="relative overflow-hidden p-7 sm:p-12 lg:p-16 bg-[#09064a] rounded-3xl border border-indigo-300/25 shadow-2xl">
        <div className="max-w-3xl flex flex-col gap-6">
          <div className="flex items-center gap-3 flex-wrap">
            <StatusBadge status="COMUNIDAD ACTIVA" />
            <span className="text-indigo-300 text-xs sm:text-sm font-medium tracking-wide">
              Laboratorio de Colaboración Universitaria • RACOODE
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-normal font-['Lalezar'] uppercase leading-[1.03] tracking-wider">
            <span className="text-amber-50">CONECTA TALENTO CON </span>
            <span className="text-indigo-300">PROYECTOS REALES</span>
          </h1>

          <p className="text-amber-50/80 text-base sm:text-lg leading-relaxed max-w-2xl">
            <strong className="text-amber-50 font-semibold">Sinergy Lab</strong>{' '}
            es la plataforma donde estudiantes y líderes de proyecto forman
            equipos multidisciplinarios, publican vacantes abiertas y
            desarrollan soluciones tecnológicas con impacto dentro y fuera del
            campus.
          </p>

          {/* Navegación principal rápida */}
          <div className="flex items-center gap-3.5 flex-wrap pt-2">
            <Button href="/proyectos" variant="primary" size="lg">
              Explorar Proyectos
            </Button>
            <Button href="/vacantes" variant="secondary" size="lg">
              Ver Vacantes Abiertas
            </Button>
            <Button
              href={user ? '/perfil' : '/login'}
              variant="ghost"
              size="lg"
            >
              {user ? 'Ir a Mi Perfil →' : 'Iniciar Sesión →'}
            </Button>
          </div>

          {/* Barra de navegación secundaria por secciones */}
          <nav
            aria-label="Navegación rápida de secciones"
            className="pt-4 border-t border-indigo-300/15 flex items-center gap-5 flex-wrap text-xs sm:text-sm text-amber-50/70"
          >
            <a
              href="#proyectos-destacados"
              className="hover:text-indigo-300 transition"
            >
              Proyectos recientes
            </a>
            <span>•</span>
            <a
              href="#vacantes-urgentes"
              className="hover:text-indigo-300 transition"
            >
              Vacantes urgentes
            </a>
            <span>•</span>
            <a
              href="#como-funciona"
              className="hover:text-indigo-300 transition"
            >
              ¿Cómo funciona?
            </a>
            <span>•</span>
            <a
              href="#accesos-rapidos"
              className="hover:text-indigo-300 transition"
            >
              Accesos directos
            </a>
          </nav>
        </div>
      </section>

      {/* 2. PROYECTOS DESTACADOS O RECIENTES */}
      <section id="proyectos-destacados" className="flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div className="flex flex-col gap-1">
            <span className="text-indigo-300 text-xs font-semibold uppercase tracking-widest">
              Iniciativas en curso
            </span>
            <h2 className="text-3xl sm:text-4xl font-normal font-['Lalezar'] uppercase tracking-wider">
              <span className="text-amber-50">PROYECTOS </span>
              <span className="text-indigo-300">DESTACADOS</span>
            </h2>
          </div>

          <Button href="/proyectos" variant="secondary" size="sm">
            Ver todos los proyectos →
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {proyectos.map((proyecto) => (
            <ProjectCard
              key={proyecto.id}
              id={proyecto.id}
              titulo={proyecto.titulo}
              descripcion={proyecto.descripcion}
              estado={proyecto.estado}
              tags={proyecto.tags}
              vacantes={proyecto.vacantes}
              lider={proyecto.lider}
            />
          ))}
        </div>
      </section>

      {/* 3. VACANTES URGENTES O DESTACADAS */}
      <section id="vacantes-urgentes" className="flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div className="flex flex-col gap-1">
            <span className="text-purple-400 text-xs font-semibold uppercase tracking-widest">
              Convocatorias prioritarias
            </span>
            <h2 className="text-3xl sm:text-4xl font-normal font-['Lalezar'] uppercase tracking-wider">
              <span className="text-amber-50">VACANTES </span>
              <span className="text-indigo-300">URGENTES</span>
            </h2>
          </div>

          <Button href="/vacantes" variant="secondary" size="sm">
            Explorar todas las vacantes →
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {vacantes.map((vacante) => (
            <VacancyCard
              key={vacante.id}
              id={vacante.id}
              rol={vacante.rol}
              proyecto={vacante.proyecto}
              lider={vacante.lider}
              area={vacante.area}
              modalidad={vacante.modalidad}
              dedicacion={vacante.dedicacion}
              descripcion={vacante.descripcion}
              requisitos={vacante.requisitos}
              estado={vacante.estado}
            />
          ))}
        </div>
      </section>

      {/* 4. SECCIÓN BREVE: CÓMO FUNCIONA LA PLATAFORMA */}
      <section
        id="como-funciona"
        className="p-7 sm:p-10 bg-[#09064a] rounded-3xl border border-indigo-300/25 flex flex-col gap-8"
      >
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <span className="text-indigo-300 text-xs font-semibold uppercase tracking-widest">
            Flujo de colaboración
          </span>
          <h2 className="text-3xl sm:text-4xl font-normal font-['Lalezar'] uppercase tracking-wider">
            <span className="text-amber-50">¿CÓMO FUNCIONA </span>
            <span className="text-indigo-300">SINERGY LAB?</span>
          </h2>
          <p className="text-amber-50/75 text-sm sm:text-base">
            En tres pasos puedes integrarte a un equipo activo o publicar una
            nueva iniciativa para reclutar talento.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PASOS_PLATAFORMA.map((paso) => (
            <div
              key={paso.numero}
              className="p-6 bg-[#130e66] rounded-2xl border border-indigo-300/20 flex flex-col gap-3"
            >
              <span className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-400/40 text-indigo-300 font-['Lalezar'] text-xl flex items-center justify-center">
                {paso.numero}
              </span>
              <h3 className="text-amber-50 text-lg font-bold font-['Jost']">
                {paso.titulo}
              </h3>
              <p className="text-amber-50/75 text-sm leading-relaxed">
                {paso.descripcion}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. ACCESOS DIRECTOS HACIA PROYECTOS, VACANTES Y PERFIL */}
      <section id="accesos-rapidos" className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <span className="text-indigo-300 text-xs font-semibold uppercase tracking-widest">
            Navegación directa
          </span>
          <h2 className="text-3xl sm:text-4xl font-normal font-['Lalezar'] uppercase tracking-wider">
            <span className="text-amber-50">ACCESOS </span>
            <span className="text-indigo-300">PRINCIPALES</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            href="/proyectos"
            className="group p-6 bg-[#09064a] hover:bg-[#130e66] rounded-3xl border border-indigo-300/25 hover:border-purple-500 transition flex flex-col justify-between gap-6"
          >
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                Catálogo
              </span>
              <h3 className="text-2xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
                Proyectos
              </h3>
              <p className="text-amber-50/75 text-sm">
                Consulta todas las iniciativas registradas, su estado de
                desarrollo, tecnologías y equipo líder.
              </p>
            </div>
            <span className="text-indigo-300 group-hover:text-amber-50 text-sm font-semibold">
              Ir a Proyectos →
            </span>
          </Link>

          <Link
            href="/vacantes"
            className="group p-6 bg-[#09064a] hover:bg-[#130e66] rounded-3xl border border-indigo-300/25 hover:border-purple-500 transition flex flex-col justify-between gap-6"
          >
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-400">
                Reclutamiento
              </span>
              <h3 className="text-2xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
                Vacantes
              </h3>
              <p className="text-amber-50/75 text-sm">
                Encuentra roles abiertos según tu carrera, disponibilidad
                semanal y habilidades técnicas.
              </p>
            </div>
            <span className="text-indigo-300 group-hover:text-amber-50 text-sm font-semibold">
              Ir a Vacantes →
            </span>
          </Link>

          <Link
            href="/perfil"
            className="group p-6 bg-[#09064a] hover:bg-[#130e66] rounded-3xl border border-purple-500/35 hover:border-purple-400 transition flex flex-col justify-between gap-6"
          >
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                {user ? `Hola, ${user.full_name}` : 'Tu cuenta'}
              </span>
              <h3 className="text-2xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
                Mi Perfil
              </h3>
              <p className="text-amber-50/75 text-sm">
                {user
                  ? 'Administra tu información académica, actualiza tu CV y gestiona tu historial de proyectos.'
                  : 'Configura tu información académica, sube tu CV y prepárate para postularte a vacantes.'}
              </p>
            </div>
            <span className="text-indigo-300 group-hover:text-amber-50 text-sm font-semibold">
              Ir a Mi Perfil →
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}