import { arrayOf, createOp, getOp, patchOp, query, queryId, ref } from './helpers';

const TAG = 'applications';

export const applicationPaths = {
  '/api/applications': {
    get: getOp(
      TAG,
      'Obtener postulaciones',
      'Postulación o postulaciones de la vacante.',
      { oneOf: [ref('Application'), arrayOf('Application')] },
      ['400', '404', '500'],
      {
        description: 'Requiere vacancyId o id. Sin ninguno responde 400.',
        parameters: [query('vacancyId', { type: 'integer' }), query('id', { type: 'integer' })],
      },
    ),
    post: createOp(
      TAG,
      'Postularse a una vacante',
      'Postulación creada.',
      'ApplicationInput',
      'Application',
      ['401', '500'],
      { description: 'Requiere sesión. applicant_id siempre es el usuario autenticado.' },
    ),
    patch: patchOp(
      TAG,
      'Actualizar postulación',
      'ApplicationChanges',
      'Application',
      'Postulación actualizada.',
      ['400', '404', '500'],
      {
        description: 'Actualiza campos sueltos. No permite cambiar applied_at.',
        parameters: [queryId()],
      },
    ),
  },
} as const;
