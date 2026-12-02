import { arrayOf, body, errors, ok, query, ref } from './helpers';

export const profilePaths = {
  '/api/profiles': {
    get: {
      tags: ['profiles'],
      summary: 'Obtener perfiles',
      description:
        'Con id devuelve un perfil (propio o cualquiera si es administrador). Sin id devuelve todos y es solo para administradores.',
      parameters: [query('id', { type: 'string', format: 'uuid' })],
      responses: {
        '200': ok('Perfil o lista de perfiles.', {
          oneOf: [ref('Profile'), arrayOf('Profile')],
        }),
        ...errors('401', '403', '404', '500'),
      },
    },
    post: {
      tags: ['profiles'],
      summary: 'Crear perfil',
      description:
        'Requiere sesión con correo @iteso.mx. Sin id crea el perfil del usuario autenticado; solo administradores pueden crear o asignar el perfil de otra persona.',
      requestBody: body('ProfileInput'),
      responses: {
        '201': ok('Perfil creado.', ref('Profile')),
        ...errors('401', '403', '500'),
      },
    },
    patch: {
      tags: ['profiles'],
      summary: 'Actualizar perfil',
      description: 'Actualiza campos sueltos. No permite cambiar role, created_at ni updated_at.',
      parameters: [query('id', { type: 'string', format: 'uuid' }, true)],
      requestBody: body('ProfileChanges'),
      responses: {
        '200': ok('Perfil actualizado.', ref('Profile')),
        ...errors('400', '404', '500'),
      },
    },
  },
} as const;
