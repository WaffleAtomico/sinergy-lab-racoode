import { describe, it, expect, vi } from 'vitest';
import { NextRequest } from 'next/server';
import {
  internalServerError,
  invalidBodyResponse,
  invalidIdResponse,
  readUpdateBody,
} from '../../src/utils/http';
import * as logger from '../../src/utils/logger';

vi.mock('../../src/utils/logger', () => ({
  logError: vi.fn(),
}));

function request(body: unknown): NextRequest {
  return new NextRequest('http://localhost/api/resource?id=1', {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('http utils', () => {
  describe('internalServerError', () => {
    it('logs the error and returns a 500 response', async () => {
      const error = new Error('boom');

      const response = internalServerError('Error updating resource:', error);

      expect(logger.logError).toHaveBeenCalledWith('Error updating resource:', error);
      expect(response.status).toBe(500);
      await expect(response.json()).resolves.toEqual({ message: 'Internal server error' });
    });
  });

  describe('invalidIdResponse', () => {
    it('returns a 400 response', async () => {
      const response = invalidIdResponse();

      expect(response.status).toBe(400);
      await expect(response.json()).resolves.toEqual({
        message: 'Valid id query parameter is required',
      });
    });

    it('accepts a custom message', async () => {
      const response = invalidIdResponse('Valid ids are required');

      await expect(response.json()).resolves.toEqual({ message: 'Valid ids are required' });
    });
  });

  describe('invalidBodyResponse', () => {
    it('returns a 400 response', async () => {
      const response = invalidBodyResponse();

      expect(response.status).toBe(400);
      await expect(response.json()).resolves.toEqual({
        message: 'Invalid or empty JSON body',
      });
    });
  });

  describe('readUpdateBody', () => {
    it('drops the id and every immutable field', async () => {
      const body = readUpdateBody(
        request({ id: 99, applied_at: 'yesterday', title: 'Renamed' }),
        ['applied_at']
      );

      await expect(body).resolves.toEqual({ title: 'Renamed' });
    });

    it('keeps all fields when nothing is immutable', async () => {
      const body = readUpdateBody(request({ id: 99, title: 'Renamed' }), []);

      await expect(body).resolves.toEqual({ title: 'Renamed' });
    });

    it('returns null when the JSON is malformed', async () => {
      const malformed = new NextRequest('http://localhost/api/resource?id=1', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: '{"broken":',
      });

      await expect(readUpdateBody(malformed, [])).resolves.toBeNull();
    });

    it('returns null when the body is empty', async () => {
      const empty = new NextRequest('http://localhost/api/resource?id=1', {
        method: 'PATCH',
      });

      await expect(readUpdateBody(empty, [])).resolves.toBeNull();
    });

    it('returns null when every field is stripped', async () => {
      const body = readUpdateBody(request({ id: 99, title: 'Renamed' }), ['title']);

      await expect(body).resolves.toBeNull();
    });
  });
});
