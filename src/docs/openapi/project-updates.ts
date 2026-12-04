import { arrayOf, createOp, deleteOp, getOp, query, queryId } from './helpers';

const TAG = 'project-updates';

export const projectUpdatePaths = {
  '/api/project-updates': {
    get: getOp(
      TAG,
      'Listar actualizaciones de un proyecto',
      'Actualizaciones del proyecto.',
      arrayOf('ProjectUpdate'),
      ['400', '500'],
      { parameters: [query('projectId', { type: 'integer' }, true)] },
    ),
    post: createOp(
      TAG,
      'Crear actualización de proyecto',
      'Actualización creada.',
      'ProjectUpdateInput',
      'ProjectUpdate',
      ['401', '403', '404', '500'],
      {
        description:
          'Requiere sesión. Solo el creador del proyecto o un administrador pueden publicar. created_by siempre es el usuario autenticado.',
      },
    ),
    delete: deleteOp(
      TAG,
      'Eliminar actualización',
      'Actualización eliminada.',
      ['400', '404', '500'],
      { parameters: [queryId()] },
    ),
  },
} as const;
