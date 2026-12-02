import { errors, ok, ref } from './helpers';

export const authPaths = {
  '/api/auth/me': {
    get: {
      tags: ['auth'],
      summary: 'Obtener sesión actual',
      description: 'Devuelve el usuario autenticado y su perfil.',
      responses: {
        '200': ok('Usuario y perfil de la sesión.', ref('AuthMe')),
        ...errors('401'),
      },
    },
  },
} as const;
