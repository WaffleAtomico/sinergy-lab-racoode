import { arrayOf, body, errors, ok, query, queryId, ref } from './helpers';

export const notificationPaths = {
  '/api/notifications': {
    get: {
      tags: ['notifications'],
      summary: 'Listar notificaciones de un destinatario',
      description: 'Requiere sesión. Un estudiante solo puede consultar sus propias notificaciones.',
      parameters: [query('recipientId', { type: 'string', format: 'uuid' }, true)],
      responses: {
        '200': ok('Notificaciones del destinatario.', arrayOf('Notification')),
        ...errors('400', '401', '403', '500'),
      },
    },
    post: {
      tags: ['notifications'],
      summary: 'Crear notificación',
      description: 'Requiere sesión. Para no administradores, recipient_id siempre es el usuario autenticado.',
      requestBody: body('NotificationInput'),
      responses: {
        '201': ok('Notificación creada.', ref('Notification')),
        ...errors('401', '500'),
      },
    },
    patch: {
      tags: ['notifications'],
      summary: 'Marcar notificación como leída',
      description: 'Acepta un readAt ISO opcional; por defecto usa la fecha actual.',
      parameters: [queryId()],
      requestBody: {
        required: false,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: { readAt: { type: 'string', format: 'date-time' } },
            },
          },
        },
      },
      responses: {
        '200': ok('Notificación actualizada.', ref('Notification')),
        ...errors('400', '404', '500'),
      },
    },
  },
} as const;
