import { arrayOf, createOp, deleteOp, errors, getOp, operation, patchOp, pathId, query, queryId } from './helpers';

const TAG = 'projects';

export const projectPaths = {
  '/api/projects': {
    get: getOp(
      TAG,
      'Listar proyectos',
      'Lista de proyectos.',
      arrayOf('Project'),
      ['500'],
      {
        description: 'Devuelve proyectos paginados.',
        parameters: [
          query('limit', { type: 'integer', default: 10, minimum: 1 }),
          query('offset', { type: 'integer', default: 0, minimum: 0 }),
        ],
      },
    ),
    post: createOp(
      TAG,
      'Crear proyecto',
      'Proyecto creado.',
      'ProjectInput',
      'Project',
      ['400', '401', '500'],
      {
        description:
          'Requiere sesión. El creador y los campos de moderación se derivan de la sesión.',
      },
    ),
    patch: patchOp(
      TAG,
      'Actualizar proyecto (query id)',
      'ProjectChanges',
      'Project',
      'Proyecto actualizado.',
      ['400', '404', '500'],
      {
        description:
          'Actualiza campos sueltos del proyecto. No permite cambiar created_by, created_at ni updated_at.',
        parameters: [queryId()],
      },
    ),
    delete: deleteOp(
      TAG,
      'Eliminar proyecto (query id)',
      'Proyecto eliminado.',
      ['400', '404', '500'],
      { parameters: [queryId()] },
    ),
  },
  '/api/projects/{id}': {
    parameters: [pathId],
    patch: patchOp(
      TAG,
      'Actualizar proyecto (ruta)',
      'ProjectChanges',
      'Project',
      'Proyecto actualizado.',
      ['400', '401', '403', '404', '500'],
      {
        description:
          'Requiere sesión. Solo el creador o un administrador pueden editar. Un estudiante no puede cambiar campos de moderación.',
      },
    ),
    delete: operation(
      TAG,
      'Eliminar proyecto (ruta)',
      {
        '204': { description: 'Proyecto eliminado.' },
        ...errors('400', '401', '403', '404', '500'),
      },
      { description: 'Solo administradores.' },
    ),
  },
} as const;
