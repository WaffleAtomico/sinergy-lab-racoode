import { arrayOf, body, errors, ok, pathId, query, queryId, ref } from './helpers';

export const projectPaths = {
  '/api/projects': {
    get: {
      tags: ['projects'],
      summary: 'Listar proyectos',
      description: 'Devuelve proyectos paginados.',
      parameters: [
        query('limit', { type: 'integer', default: 10, minimum: 1 }),
        query('offset', { type: 'integer', default: 0, minimum: 0 }),
      ],
      responses: {
        '200': ok('Lista de proyectos.', arrayOf('Project')),
        ...errors('500'),
      },
    },
    post: {
      tags: ['projects'],
      summary: 'Crear proyecto',
      description: 'Requiere sesión. El creador y los campos de moderación se derivan de la sesión.',
      requestBody: body('ProjectInput'),
      responses: {
        '201': ok('Proyecto creado.', ref('Project')),
        ...errors('400', '401', '500'),
      },
    },
    patch: {
      tags: ['projects'],
      summary: 'Actualizar proyecto (query id)',
      description: 'Actualiza campos sueltos del proyecto. No permite cambiar created_by, created_at ni updated_at.',
      parameters: [queryId()],
      requestBody: body('ProjectChanges'),
      responses: {
        '200': ok('Proyecto actualizado.', ref('Project')),
        ...errors('400', '404', '500'),
      },
    },
    delete: {
      tags: ['projects'],
      summary: 'Eliminar proyecto (query id)',
      parameters: [queryId()],
      responses: {
        '200': ok('Proyecto eliminado.', ref('Message')),
        ...errors('400', '404', '500'),
      },
    },
  },
  '/api/projects/{id}': {
    parameters: [pathId],
    patch: {
      tags: ['projects'],
      summary: 'Actualizar proyecto (ruta)',
      description:
        'Requiere sesión. Solo el creador o un administrador pueden editar. Un estudiante no puede cambiar campos de moderación.',
      requestBody: body('ProjectChanges'),
      responses: {
        '200': ok('Proyecto actualizado.', ref('Project')),
        ...errors('400', '401', '403', '404', '500'),
      },
    },
    delete: {
      tags: ['projects'],
      summary: 'Eliminar proyecto (ruta)',
      description: 'Solo administradores.',
      responses: {
        '204': { description: 'Proyecto eliminado.' },
        ...errors('400', '401', '403', '404', '500'),
      },
    },
  },
} as const;
