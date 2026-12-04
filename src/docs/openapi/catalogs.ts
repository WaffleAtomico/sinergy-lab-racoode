import { arrayOf, createOp, getOp, query, ref } from './helpers';

const catalog = (schema: string, plural: string, singular: string, created: string) => ({
  get: getOp(
    'catalogs',
    `Obtener ${plural}`,
    `${singular} o lista de ${plural}.`,
    { oneOf: [ref(schema), arrayOf(schema)] },
    ['404', '500'],
    { parameters: [query('id', { type: 'integer' })] },
  ),
  post: createOp(
    'catalogs',
    `Crear ${singular}`,
    created,
    `${schema}Input`,
    schema,
    ['401', '403', '500'],
    { description: 'Solo administradores.' },
  ),
});

export const catalogPaths = {
  '/api/careers': catalog('Career', 'carreras', 'Carrera', 'Carrera creada.'),
  '/api/skills': catalog('Skill', 'habilidades', 'Habilidad', 'Habilidad creada.'),
  '/api/topics': catalog('Topic', 'temas', 'Tema', 'Tema creado.'),
} as const;
