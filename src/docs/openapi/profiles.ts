import { arrayOf, createOp, getOp, patchOp, query, ref } from './helpers';

const TAG = 'profiles';

export const profilePaths = {
  '/api/profiles': {
    get: getOp(
      TAG,
      'Obtener perfiles',
      'Perfil o lista de perfiles.',
      { oneOf: [ref('Profile'), arrayOf('Profile')] },
      ['401', '403', '404', '500'],
      {
        description:
          'Con id devuelve un perfil (propio o cualquiera si es administrador). Sin id devuelve todos y es solo para administradores.',
        parameters: [query('id', { type: 'string', format: 'uuid' })],
      },
    ),
    post: createOp(
      TAG,
      'Crear perfil',
      'Perfil creado.',
      'ProfileInput',
      'Profile',
      ['401', '403', '500'],
      {
        description:
          'Requiere sesión con correo @iteso.mx. Sin id crea el perfil del usuario autenticado; solo administradores pueden crear o asignar el perfil de otra persona.',
      },
    ),
    patch: patchOp(
      TAG,
      'Actualizar perfil',
      'ProfileChanges',
      'Profile',
      'Perfil actualizado.',
      ['400', '404', '500'],
      {
        description: 'Actualiza campos sueltos. No permite cambiar role, created_at ni updated_at.',
        parameters: [query('id', { type: 'string', format: 'uuid' }, true)],
      },
    ),
  },
} as const;
