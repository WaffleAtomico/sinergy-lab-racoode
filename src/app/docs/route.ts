import { NextResponse } from 'next/server';
import { buildOpenApiDocument } from '../../docs/openapi';

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';

interface Schema {
  $ref?: string;
  type?: string;
  oneOf?: Schema[];
  items?: Schema;
}

interface Parameter {
  name: string;
  in: string;
  required?: boolean;
  description?: string;
}

interface Operation {
  tags?: string[];
  summary?: string;
  description?: string;
  parameters?: Parameter[];
  requestBody?: { content?: Record<string, { schema?: Schema }> };
  responses?: Record<string, { description?: string }>;
}

type PathItem = { parameters?: Parameter[] } & Partial<Record<Method, Operation>>;

interface Spec {
  info: { title: string; description: string };
  tags: { name: string; description?: string }[];
  paths: Record<string, PathItem>;
}

const escapeHtml = (value: unknown) =>
  String(value).replace(/[&<>"']/g, (char) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return map[char];
  });

function schemaName(schema?: Schema): string {
  if (!schema) return '';
  if (schema.$ref) return schema.$ref.split('/').pop() ?? '';
  if (schema.oneOf) return schema.oneOf.map(schemaName).join(' | ');
  if (schema.type === 'array') return `[${schemaName(schema.items)}]`;
  return schema.type ?? '';
}

const METHODS: Method[] = ['get', 'post', 'put', 'patch', 'delete'];

function renderOperation(path: string, item: PathItem, method: Method, op: Operation) {
  const parameters = [...(item.parameters ?? []), ...(op.parameters ?? [])];
  const requestSchema = schemaName(op.requestBody?.content?.['application/json']?.schema);
  const responses = Object.entries(op.responses ?? {})
    .map(([code, response]) => `${code} ${escapeHtml(response.description ?? '')}`)
    .join('<br>');

  return `
    <article class="op">
      <h3><span class="method ${method}">${method.toUpperCase()}</span> <code>${escapeHtml(path)}</code></h3>
      <p><strong>${escapeHtml(op.summary ?? '')}</strong></p>
      ${op.description ? `<p class="muted">${escapeHtml(op.description)}</p>` : ''}
      ${
        parameters.length
          ? `<p class="label">Parámetros</p><ul>${parameters
              .map(
                (parameter) =>
                  `<li><code>${escapeHtml(parameter.name)}</code> (${escapeHtml(parameter.in)}${parameter.required ? ', requerido' : ''}) — ${escapeHtml(parameter.description ?? '')}</li>`
              )
              .join('')}</ul>`
          : ''
      }
      ${requestSchema ? `<p class="label">Cuerpo</p><p><code>${escapeHtml(requestSchema)}</code></p>` : ''}
      <p class="label">Respuestas</p><p>${responses}</p>
    </article>`;
}

export function GET() {
  const spec = buildOpenApiDocument() as unknown as Spec;

  const byTag = new Map<string, string[]>();
  for (const [path, item] of Object.entries(spec.paths)) {
    for (const method of METHODS) {
      const op = item[method];
      if (!op) continue;
      const tag = op.tags?.[0] ?? 'otros';
      const list = byTag.get(tag) ?? [];
      list.push(renderOperation(path, item, method, op));
      byTag.set(tag, list);
    }
  }

  const sections = spec.tags
    .map((tag) => {
      const operations = byTag.get(tag.name);
      if (!operations?.length) return '';
      return `<section><h2>${escapeHtml(tag.name)} <span class="muted">— ${escapeHtml(tag.description ?? '')}</span></h2>${operations.join('')}</section>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(spec.info.title)} — Documentación</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 60rem; padding: 0 1rem; line-height: 1.5; color: #1f2937; }
    h1, h2, h3 { line-height: 1.2; }
    code { background: #f3f4f6; padding: .1rem .3rem; border-radius: .25rem; }
    .op { border: 1px solid #e5e7eb; border-radius: .5rem; padding: 1rem; margin: 1rem 0; }
    .muted { color: #6b7280; }
    .label { font-weight: 600; margin-bottom: 0; }
    .method { color: #fff; border-radius: .25rem; padding: .1rem .4rem; font-size: .8rem; }
    .get { background: #2563eb; } .post { background: #059669; } .patch { background: #d97706; } .delete { background: #dc2626; }
  </style>
</head>
<body>
  <h1>${escapeHtml(spec.info.title)}</h1>
  <p class="muted">${escapeHtml(spec.info.description)}</p>
  <p>Especificación OpenAPI 3.0: <a href="/openapi.json"><code>/openapi.json</code></a> — se puede importar en Swagger UI o Postman.</p>
  ${sections}
</body>
</html>`;

  return new NextResponse(html, {
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
}
