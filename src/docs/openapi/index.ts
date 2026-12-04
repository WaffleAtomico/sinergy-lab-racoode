import { schemas, responses } from './schemas';
import { projectPaths } from './projects';
import { profilePaths } from './profiles';
import { vacancyPaths } from './vacancies';
import { applicationPaths } from './applications';
import { projectMemberPaths } from './project-members';
import { projectUpdatePaths } from './project-updates';
import { notificationPaths } from './notifications';
import { authPaths } from './auth';
import { catalogPaths } from './catalogs';

// One spec module per resource keeps the contract reviewable beside the code.
export function buildOpenApiDocument() {
  return {
    openapi: '3.0.3',
    info: {
      title: 'Sinergy Lab API',
      version: '1.0.0',
      description:
        'API de proyectos, perfiles, vacantes, postulaciones, miembros, actualizaciones y notificaciones. La autenticación usa la sesión de Supabase.',
    },
    servers: [{ url: '/' }],
    tags: [
      { name: 'auth', description: 'Sesión del usuario autenticado.' },
      { name: 'projects', description: 'Proyectos y su moderación.' },
      { name: 'profiles', description: 'Perfiles de estudiantes y administradores.' },
      { name: 'vacancies', description: 'Vacantes publicadas para cada proyecto.' },
      { name: 'applications', description: 'Postulaciones a vacantes.' },
      { name: 'project-members', description: 'Miembros asignados a un proyecto.' },
      { name: 'project-updates', description: 'Avances publicados de un proyecto.' },
      { name: 'notifications', description: 'Notificaciones por destinatario.' },
      { name: 'catalogs', description: 'Catálogos de carreras, habilidades y temas.' },
    ],
    paths: {
      ...authPaths,
      ...projectPaths,
      ...profilePaths,
      ...vacancyPaths,
      ...applicationPaths,
      ...projectMemberPaths,
      ...projectUpdatePaths,
      ...notificationPaths,
      ...catalogPaths,
    },
    components: { schemas, responses },
  };
}
