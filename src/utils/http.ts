import { NextRequest, NextResponse } from 'next/server';
import * as logger from './logger';

export function internalServerError(context: string, error: unknown) {
  logger.logError(context, error);
  return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
}

export function invalidIdResponse(message = 'Valid id query parameter is required') {
  return NextResponse.json({ message }, { status: 400 });
}

export function invalidBodyResponse(message = 'Invalid or empty JSON body') {
  return NextResponse.json({ message }, { status: 400 });
}

/**
 * Reads a JSON body for an update, dropping fields clients may not change.
 * Returns null when the body is not a JSON object or has nothing left to update.
 */
export async function readUpdateBody<T>(
  request: NextRequest,
  immutable: string[]
): Promise<Partial<T> | null> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return null;
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return null;
  }

  const data = { ...body } as Record<string, unknown>;
  delete data.id;
  for (const field of immutable) delete data[field];
  return Object.keys(data).length > 0 ? (data as unknown as Partial<T>) : null;
}
