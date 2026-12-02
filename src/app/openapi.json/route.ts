import { NextResponse } from 'next/server';
import { buildOpenApiDocument } from '../../docs/openapi';

export function GET() {
  return NextResponse.json(buildOpenApiDocument());
}
