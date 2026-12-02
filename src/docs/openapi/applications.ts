import { arrayOf, body, errors, ok, query, queryId, ref } from './helpers';

export const applicationPaths = {
  '/api/applications': {
    get: {
      tags: ['applications'],
      summary: 'Obtener postulaciones',
      description: 'Requiere vacancyId o id. Sin ninguno responde 400.',
      parameters: [
        query('vacancyId', { type: 'integer' }),
        query('id', { type: 'integer' }),
      ],
      responses: {
        '200': ok('Postulación o postulaciones de la vacante.', {
          oneOf: [ref('Application'), arrayOf('Application')],
        }),
        ...errors('400', '404', '500'),
      },
    },
    post: {
      tags: ['applications'],
      summary: 'Postularse a una vacante',
      description: 'Requiere sesión. applicant_id siempre es el usuario autenticado.',
      requestBody: body('ApplicationInput'),
      responses: {
        '201': ok('Postulación creada.', ref('Application')),
        ...errors('401', '500'),
      },
    },
    patch: {
      tags: ['applications'],
      summary: 'Actualizar postulación',
      description: 'Actualiza campos sueltos. No permite cambiar applied_at.',
      parameters: [queryId()],
      requestBody: body('ApplicationChanges'),
      responses: {
        '200': ok('Postulación actualizada.', ref('Application')),
        ...errors('400', '404', '500'),
      },
    },
  },
} as const;
