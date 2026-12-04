import { getOp, ref } from './helpers';

const TAG = 'auth';

export const authPaths = {
  '/api/auth/me': {
    get: getOp(TAG, 'Obtener sesión actual', 'Usuario y perfil de la sesión.', ref('AuthMe'), ['401'], {
      description: 'Devuelve el usuario autenticado y su perfil.',
    }),
  },
} as const;
