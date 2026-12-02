// Small helpers so each resource file only describes what is specific to it.
export const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });

export const responseRef = (name: string) => ({ $ref: `#/components/responses/${name}` });

export const ok = (description: string, schema: object) => ({
  description,
  content: { 'application/json': { schema } },
});

export const arrayOf = (name: string) => ({ type: 'array', items: ref(name) });

export const body = (name: string) => ({
  required: true,
  content: { 'application/json': { schema: ref(name) } },
});

const errorResponses = {
  '400': responseRef('BadRequest'),
  '401': responseRef('Unauthorized'),
  '403': responseRef('Forbidden'),
  '404': responseRef('NotFound'),
  '500': responseRef('InternalServerError'),
};

export const errors = (...codes: Array<keyof typeof errorResponses>) =>
  Object.fromEntries(codes.map((code) => [code, errorResponses[code]]));

export const query = (
  name: string,
  schema: object,
  required = false,
  description?: string,
) => ({
  name,
  in: 'query',
  ...(required ? { required } : {}),
  schema,
  ...(description ? { description } : {}),
});

export const queryId = (description = 'ID numérico del recurso') =>
  query('id', { type: 'integer' }, true, description);

export const pathId = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer' },
};
