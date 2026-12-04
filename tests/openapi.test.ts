import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { buildOpenApiDocument } from '../src/docs/openapi';

const API_DIR = join(process.cwd(), 'src', 'app', 'api');
const METHODS = ['get', 'post', 'put', 'patch', 'delete'];

function routeFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return routeFiles(path);
    return entry === 'route.ts' ? [path] : [];
  });
}

function openApiUrl(file: string): string {
  return `/${relative(join(process.cwd(), 'src', 'app'), file)
    .replace(/\/route\.ts$/, '')
    .replace(/\[([^\]]+)\]/g, '{$1}')}`;
}

function implementedOperations() {
  return routeFiles(API_DIR).flatMap((file) => {
    const source = readFileSync(file, 'utf8');
    const methods = [...source.matchAll(/export\s+(?:async\s+)?function\s+(GET|POST|PUT|PATCH|DELETE)\b/g)];
    return methods.map((match) => ({ path: openApiUrl(file), method: match[1].toLowerCase() }));
  });
}

function collectRefs(node: unknown, refs: string[] = []): string[] {
  if (Array.isArray(node)) {
    node.forEach((value) => collectRefs(value, refs));
  } else if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      if (key === '$ref' && typeof value === 'string') refs.push(value);
      else collectRefs(value, refs);
    }
  }
  return refs;
}

describe('OpenAPI documentation', () => {
  const document = buildOpenApiDocument() as unknown as {
    paths: Record<string, Record<string, { responses: Record<string, unknown> }>>;
    components: {
      schemas: Record<string, unknown>;
      responses: Record<string, unknown>;
    };
  };

  it('documents every implemented API route and method', () => {
    for (const { path, method } of implementedOperations()) {
      expect(document.paths[path]?.[method], `${method.toUpperCase()} ${path} sin documentar`).toBeDefined();
      expect(Object.keys(document.paths[path][method].responses).length).toBeGreaterThan(0);
    }
  });

  it('does not document routes that are not implemented', () => {
    const implemented = new Set(implementedOperations().map(({ path, method }) => `${path} ${method}`));

    for (const [path, item] of Object.entries(document.paths)) {
      for (const method of METHODS) {
        if (item[method]) {
          expect(implemented.has(`${path} ${method}`), `${method.toUpperCase()} ${path} no existe`).toBe(true);
        }
      }
    }
  });

  it('resolves every component reference', () => {
    for (const ref of collectRefs(document)) {
      const name = ref.split('/').pop() as string;
      expect(document.components.schemas[name] ?? document.components.responses[name], ref).toBeDefined();
    }
  });
});
