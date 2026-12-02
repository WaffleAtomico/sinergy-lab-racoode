import { arrayOf, body, errors, ok, query, ref } from './helpers';

export const projectMemberPaths = {
  '/api/project-members': {
    get: {
      tags: ['project-members'],
      summary: 'Listar miembros de un proyecto',
      parameters: [query('projectId', { type: 'integer' }, true)],
      responses: {
        '200': ok('Miembros del proyecto.', arrayOf('ProjectMember')),
        ...errors('400', '500'),
      },
    },
    post: {
      tags: ['project-members'],
      summary: 'Agregar miembro a un proyecto',
      description: 'Requiere sesión. Solo el creador del proyecto o un administrador pueden agregar miembros.',
      requestBody: body('ProjectMemberInput'),
      responses: {
        '201': ok('Miembro agregado.', ref('ProjectMember')),
        ...errors('400', '401', '403', '404', '500'),
      },
    },
    delete: {
      tags: ['project-members'],
      summary: 'Quitar miembro de un proyecto',
      parameters: [
        query('projectId', { type: 'integer' }, true),
        query('profileId', { type: 'string', format: 'uuid' }, true),
      ],
      responses: {
        '200': ok('Miembro eliminado.', ref('Message')),
        ...errors('400', '404', '500'),
      },
    },
  },
} as const;
