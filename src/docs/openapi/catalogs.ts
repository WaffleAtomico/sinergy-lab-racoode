import { arrayOf, body, errors, ok, query, ref } from './helpers';

const catalog = (schema: string, plural: string, singular: string, created: string) => ({
  get: {
    tags: ['catalogs'],
    summary: `Obtener ${plural}`,
    parameters: [query('id', { type: 'integer' })],
    responses: {
      '200': ok(`${singular} o lista de ${plural}.`, {
        oneOf: [ref(schema), arrayOf(schema)],
      }),
      ...errors('404', '500'),
    },
  },
  post: {
    tags: ['catalogs'],
    summary: `Crear ${singular}`,
    description: 'Solo administradores.',
    requestBody: body(`${schema}Input`),
    responses: {
      '201': ok(created, ref(schema)),
      ...errors('401', '403', '500'),
    },
  },
});

export const catalogPaths = {
  '/api/careers': catalog('Career', 'carreras', 'Carrera', 'Carrera creada.'),
  '/api/skills': catalog('Skill', 'habilidades', 'Habilidad', 'Habilidad creada.'),
  '/api/topics': catalog('Topic', 'temas', 'Tema', 'Tema creado.'),
} as const;
