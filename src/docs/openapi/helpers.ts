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

export type ErrorCode = keyof typeof errorResponses;

export const errors = (...codes: ErrorCode[]) =>
  Object.fromEntries(codes.map((code) => [code, errorResponses[code]]));

type OperationOptions = {
  description?: string;
  parameters?: unknown[];
  requestBody?: unknown;
};

export const operation = (
  tag: string,
  summary: string,
  responses: Record<string, unknown>,
  options: OperationOptions = {},
) => ({
  tags: [tag],
  summary,
  ...(options.description ? { description: options.description } : {}),
  ...(options.parameters ? { parameters: options.parameters } : {}),
  ...(options.requestBody ? { requestBody: options.requestBody } : {}),
  responses,
});

export const getOp = (
  tag: string,
  summary: string,
  okDescription: string,
  schema: object,
  codes: ErrorCode[],
  options: OperationOptions = {},
) =>
  operation(
    tag,
    summary,
    { '200': ok(okDescription, schema), ...errors(...codes) },
    options,
  );

export const createOp = (
  tag: string,
  summary: string,
  okDescription: string,
  inputSchema: string,
  schema: string,
  codes: ErrorCode[],
  options: OperationOptions = {},
) =>
  operation(
    tag,
    summary,
    { '201': ok(okDescription, ref(schema)), ...errors(...codes) },
    { ...options, requestBody: body(inputSchema) },
  );

export const deleteOp = (
  tag: string,
  summary: string,
  okDescription: string,
  codes: ErrorCode[],
  options: OperationOptions = {},
) =>
  operation(
    tag,
    summary,
    { '200': ok(okDescription, ref('Message')), ...errors(...codes) },
    options,
  );

export const patchOp = (
  tag: string,
  summary: string,
  changesSchema: string,
  schema: string,
  okDescription: string,
  codes: ErrorCode[],
  options: OperationOptions = {},
) =>
  operation(
    tag,
    summary,
    { '200': ok(okDescription, ref(schema)), ...errors(...codes) },
    { ...options, requestBody: body(changesSchema) },
  );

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
