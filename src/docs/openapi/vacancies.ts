import { arrayOf, body, errors, ok, query, queryId, ref } from './helpers';

export const vacancyPaths = {
  '/api/vacancies': {
    get: {
      tags: ['vacancies'],
      summary: 'Obtener vacantes',
      description: 'Requiere el parámetro projectId o id, no ambos.',
      parameters: [
        query('projectId', { type: 'integer' }, true, 'ID del proyecto.'),
        query('id', { type: 'integer' }),
      ],
      responses: {
        '200': ok('Vacante o vacantes del proyecto.', {
          oneOf: [ref('Vacancy'), arrayOf('Vacancy')],
        }),
        ...errors('400', '404', '500'),
      },
    },
    post: {
      tags: ['vacancies'],
      summary: 'Crear vacante',
      description: 'Requiere sesión. Solo el creador del proyecto o un administrador pueden crear vacantes.',
      requestBody: body('VacancyInput'),
      responses: {
        '201': ok('Vacante creada.', ref('Vacancy')),
        ...errors('401', '403', '404', '500'),
      },
    },
    patch: {
      tags: ['vacancies'],
      summary: 'Actualizar vacante',
      description: 'Actualiza campos sueltos. No permite cambiar created_at ni updated_at.',
      parameters: [queryId()],
      requestBody: body('VacancyChanges'),
      responses: {
        '200': ok('Vacante actualizada.', ref('Vacancy')),
        ...errors('400', '404', '500'),
      },
    },
    delete: {
      tags: ['vacancies'],
      summary: 'Eliminar vacante',
      parameters: [queryId()],
      responses: {
        '200': ok('Vacante eliminada.', ref('Message')),
        ...errors('400', '404', '500'),
      },
    },
  },
} as const;
