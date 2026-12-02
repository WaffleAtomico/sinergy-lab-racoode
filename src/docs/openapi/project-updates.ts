import { arrayOf, body, errors, ok, query, queryId, ref } from './helpers';

export const projectUpdatePaths = {
  '/api/project-updates': {
    get: {
      tags: ['project-updates'],
      summary: 'Listar actualizaciones de un proyecto',
      parameters: [query('projectId', { type: 'integer' }, true)],
      responses: {
        '200': ok('Actualizaciones del proyecto.', arrayOf('ProjectUpdate')),
        ...errors('400', '500'),
      },
    },
    post: {
      tags: ['project-updates'],
      summary: 'Crear actualización de proyecto',
      description:
        'Requiere sesión. Solo el creador del proyecto o un administrador pueden publicar. created_by siempre es el usuario autenticado.',
      requestBody: body('ProjectUpdateInput'),
      responses: {
        '201': ok('Actualización creada.', ref('ProjectUpdate')),
        ...errors('401', '403', '404', '500'),
      },
    },
    delete: {
      tags: ['project-updates'],
      summary: 'Eliminar actualización',
      parameters: [queryId()],
      responses: {
        '200': ok('Actualización eliminada.', ref('Message')),
        ...errors('400', '404', '500'),
      },
    },
  },
} as const;
