'use client';

import React, { useEffect, useState } from 'react';
import { VacancyCard } from '../../components/VacancyCard';

interface RawVacancy {
  id: number;
  project_id: number;
  career_id?: number | null;
  title: string;
  description: string;
  positions_total: number;
  hours_per_week: number;
  collaboration_type: string;
  is_urgent: boolean;
  status: string;
}

interface RawProject {
  id: number;
  title: string;
  created_by?: string;
  moderation_status?: string;
}

interface RawCareer {
  id: number;
  name: string;
}

interface RawProfile {
  id: string;
  full_name?: string;
}

export default function VacantesPage() {
  const [areaActiva, setAreaActiva] = useState('Todas');
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading] = useState(true);
  const [vacantes, setVacantes] = useState<
    Array<{
      id: number;
      rol: string;
      proyecto: string;
      lider: string;
      area: string;
      modalidad: string;
      dedicacion: string;
      descripcion: string;
      requisitos: string[];
      estado: string;
    }>
  >([]);

  useEffect(() => {
    let active = true;

    async function cargarVacantes() {
      try {
        setLoading(true);
        const [vacRes, projRes, carRes, profRes] = await Promise.all([
          fetch('/api/vacancies'),
          fetch('/api/projects?limit=100'),
          fetch('/api/careers').catch(() => null),
          fetch('/api/profiles?limit=200').catch(() => null),
        ]);

        if (!active) return;

        const vacData: RawVacancy[] = vacRes.ok ? await vacRes.json() : [];
        const projData: RawProject[] = projRes.ok ? await projRes.json() : [];
        const carData: RawCareer[] =
          carRes && carRes.ok ? await carRes.json() : [];
        const profData: RawProfile[] =
          profRes && profRes.ok ? await profRes.json() : [];

        const projectsMap = new Map<number, RawProject>();
        if (Array.isArray(projData)) {
          projData.forEach((p) => projectsMap.set(Number(p.id), p));
        }

        const careersMap = new Map<number, string>();
        if (Array.isArray(carData)) {
          carData.forEach((c) => careersMap.set(Number(c.id), c.name));
        }

        const profilesMap = new Map<string, string>();
        if (Array.isArray(profData)) {
          profData.forEach((p) => {
            if (p.id && p.full_name) profilesMap.set(p.id, p.full_name);
          });
        }

        const abiertas = (Array.isArray(vacData) ? vacData : []).filter(
          (v) => (v.status || 'open').toLowerCase() === 'open'
        );

        const mapeadas = abiertas.map((v) => {
          const proj = projectsMap.get(Number(v.project_id));
          const liderNombre =
            (proj?.created_by && profilesMap.get(proj.created_by)) ||
            'Líder RACOODE';
          const areaNombre =
            (v.career_id && careersMap.get(Number(v.career_id))) ||
            'Multidisciplinario';

          const requisitos = [
            `${v.positions_total} lugar(es)`,
            v.collaboration_type === 'paid' ? 'Remunerado' : 'Voluntariado',
            ...(v.is_urgent ? ['Urgente'] : []),
          ];

          return {
            id: v.id,
            rol: v.title,
            proyecto: proj?.title || `Proyecto #${v.project_id}`,
            lider: liderNombre,
            area: areaNombre,
            modalidad: 'Campus ITESO',
            dedicacion: `${v.hours_per_week} hrs / semana`,
            descripcion: v.description,
            requisitos,
            estado: 'ABIERTA',
          };
        });

        setVacantes(mapeadas);
      } catch (err) {
        console.error('Error cargando vacantes:', err);
      } finally {
        if (active) setLoading(false);
      }
    }

    void cargarVacantes();
    return () => {
      active = false;
    };
  }, []);

  const areasDisponibles = [
    'Todas',
    ...Array.from(new Set(vacantes.map((v) => v.area))),
  ];

  const vacantesFiltradas = vacantes.filter((v) => {
    const coincideArea = areaActiva === 'Todas' || v.area === areaActiva;
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      v.rol.toLowerCase().includes(texto) ||
      v.proyecto.toLowerCase().includes(texto) ||
      v.descripcion.toLowerCase().includes(texto);
    return coincideArea && coincideTexto;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16 sm:pb-20 flex flex-col gap-8 sm:gap-10">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 sm:gap-8">
        <div className="max-w-2xl flex flex-col gap-2">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-normal font-['Lalezar'] uppercase leading-[1.05] tracking-wider">
            <span className="text-amber-50">VACANTES </span>
            <span className="text-indigo-300">ABIERTAS</span>
          </h1>
          <p className="text-amber-50/75 text-sm sm:text-base leading-relaxed">
            Encuentra roles disponibles en proyectos estudiantiles activos y súmate a un equipo interdisciplinario.
          </p>
        </div>

        <div className="w-full lg:w-[460px] p-4 sm:p-5 bg-[#09064a] rounded-2xl border border-indigo-300/25 flex flex-col gap-3">
          <h2 className="text-amber-50 text-base sm:text-lg font-bold font-['Jost']">
            Buscar Vacante
          </h2>
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por rol, habilidad o proyecto..."
            className="w-full px-4 py-2.5 bg-[#130e66] rounded-xl border border-indigo-300/25 text-amber-50 placeholder:text-amber-50/50 text-sm focus:outline-none focus:border-purple-500 transition"
          />
        </div>
      </div>

      {/* FILTROS POR ÁREA */}
      <div className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {areasDisponibles.map((area) => {
          const activo = areaActiva === area;
          return (
            <button
              key={area}
              onClick={() => setAreaActiva(area)}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-['Jost'] whitespace-nowrap shrink-0 transition cursor-pointer ${
                activo
                  ? 'bg-purple-600 text-amber-50 font-semibold shadow-md shadow-purple-600/25'
                  : 'bg-[#09064a] text-amber-50/75 hover:text-amber-50 font-medium border border-indigo-300/25'
              }`}
            >
              {area}
            </button>
          );
        })}
      </div>

      {/* LISTA DE VACANTES */}
      {loading ? (
        <div className="p-10 bg-[#09064a] rounded-2xl border border-indigo-300/20 text-center text-amber-50/70 text-sm">
          Cargando vacantes abiertas...
        </div>
      ) : vacantesFiltradas.length === 0 ? (
        <div className="p-10 bg-[#09064a] rounded-2xl border border-indigo-300/20 text-center text-amber-50/70 text-sm">
          No hay vacantes abiertas que coincidan con tu búsqueda.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {vacantesFiltradas.map((vacante) => (
            <VacancyCard key={vacante.id} {...vacante} />
          ))}
        </div>
      )}
    </div>
  );
}