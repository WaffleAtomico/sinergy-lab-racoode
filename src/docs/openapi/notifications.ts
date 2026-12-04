import { arrayOf, createOp, errors, getOp, ok, operation, query, queryId, ref } from './helpers';

const TAG = 'notifications';

export const notificationPaths = {
  '/api/notifications': {
    get: getOp(
      TAG,
      'Listar notificaciones de un destinatario',
      'Notificaciones del destinatario.',
      arrayOf('Notification'),
      ['400', '401', '403', '500'],
      {
        description:
          'Requiere sesión. Un estudiante solo puede consultar sus propias notificaciones.',
        parameters: [query('recipientId', { type: 'string', format: 'uuid' }, true)],
      },
    ),
    post: createOp(
      TAG,
      'Crear notificación',
      'Notificación creada.',
      'NotificationInput',
      'Notification',
      ['401', '500'],
      {
        description:
          'Requiere sesión. Para no administradores, recipient_id siempre es el usuario autenticado.',
      },
    ),
    patch: operation(
      TAG,
      'Marcar notificación como leída',
      {
        '200': ok('Notificación actualizada.', ref('Notification')),
        ...errors('400', '404', '500'),
      },
      {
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
      },
    ),
  },
} as const;
