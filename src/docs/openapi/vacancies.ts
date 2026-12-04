import { arrayOf, createOp, deleteOp, getOp, patchOp, query, queryId, ref } from './helpers';

const TAG = 'vacancies';

export const vacancyPaths = {
  '/api/vacancies': {
    get: getOp(
      TAG,
      'Obtener vacantes',
      'Vacante o vacantes del proyecto.',
      { oneOf: [ref('Vacancy'), arrayOf('Vacancy')] },
      ['400', '404', '500'],
      {
        description: 'Requiere el parámetro projectId o id, no ambos.',
        parameters: [
          query('projectId', { type: 'integer' }, true, 'ID del proyecto.'),
          query('id', { type: 'integer' }),
        ],
      },
    ),
    post: createOp(
      TAG,
      'Crear vacante',
      'Vacante creada.',
      'VacancyInput',
      'Vacancy',
      ['401', '403', '404', '500'],
      {
        description:
          'Requiere sesión. Solo el creador del proyecto o un administrador pueden crear vacantes.',
      },
    ),
    patch: patchOp(
      TAG,
      'Actualizar vacante',
      'VacancyChanges',
      'Vacancy',
      'Vacante actualizada.',
      ['400', '404', '500'],
      {
        description: 'Actualiza campos sueltos. No permite cambiar created_at ni updated_at.',
        parameters: [queryId()],
      },
    ),
    delete: deleteOp(TAG, 'Eliminar vacante', 'Vacante eliminada.', ['400', '404', '500'], {
      parameters: [queryId()],
    }),
  },
} as const;
