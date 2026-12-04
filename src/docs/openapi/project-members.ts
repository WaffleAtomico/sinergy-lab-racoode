import { arrayOf, createOp, deleteOp, getOp, query } from './helpers';

const TAG = 'project-members';

export const projectMemberPaths = {
  '/api/project-members': {
    get: getOp(
      TAG,
      'Listar miembros de un proyecto',
      'Miembros del proyecto.',
      arrayOf('ProjectMember'),
      ['400', '500'],
      { parameters: [query('projectId', { type: 'integer' }, true)] },
    ),
    post: createOp(
      TAG,
      'Agregar miembro a un proyecto',
      'Miembro agregado.',
      'ProjectMemberInput',
      'ProjectMember',
      ['400', '401', '403', '404', '500'],
      {
        description:
          'Requiere sesión. Solo el creador del proyecto o un administrador pueden agregar miembros.',
      },
    ),
    delete: deleteOp(
      TAG,
      'Quitar miembro de un proyecto',
      'Miembro eliminado.',
      ['400', '404', '500'],
      {
        parameters: [
          query('projectId', { type: 'integer' }, true),
          query('profileId', { type: 'string', format: 'uuid' }, true),
        ],
      },
    ),
  },
} as const;
