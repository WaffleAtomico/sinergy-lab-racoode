import { describe, it, expect, vi, beforeEach } from 'vitest';

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  getProfileById: vi.fn(),
  headers: vi.fn(),
}));

vi.mock('next/headers', () => ({
  headers: mocks.headers,
}));

vi.mock('../src/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser: mocks.getUser } }),
}));

vi.mock('../src/repositories/profile.repository', () => ({
  getProfileById: mocks.getProfileById,
}));

import {
  getAuthenticatedUser,
  getAuthContext,
  unauthorized,
  forbidden,
} from '../src/lib/auth';

const profile = {
  id: 'user-1',
  full_name: 'Oscar Penilla',
  career_id: 1,
  semester: 5,
  role: 'student',
  show_project_history: true,
  created_at: new Date(),
  updated_at: new Date(),
};

describe('getAuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.headers.mockRejectedValue(new Error('Outside request context'));
  });

  it('returns the user and profile for a valid token', async () => {
    mocks.getUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'oscar.penilla@iteso.mx' } },
      error: null,
    });
    mocks.getProfileById.mockResolvedValue(profile);

    const auth = await getAuthContext();

    expect(auth).toEqual({
      userId: 'user-1',
      email: 'oscar.penilla@iteso.mx',
      role: 'student',
      profile,
    });
  });

  it('returns null when the token is invalid', async () => {
    mocks.getUser.mockResolvedValue({
      data: { user: null },
      error: new Error('invalid token'),
    });

    await expect(getAuthContext()).resolves.toBeNull();
    expect(mocks.getProfileById).not.toHaveBeenCalled();
  });

  it('returns null when the user has no profile', async () => {
    mocks.getUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'oscar.penilla@iteso.mx' } },
      error: null,
    });
    mocks.getProfileById.mockResolvedValue(undefined);

    await expect(getAuthContext()).resolves.toBeNull();
  });

  it('extrae el token Bearer desde headers y cubre respuestas 401/403', async () => {
    mocks.headers.mockResolvedValueOnce(
      new Headers({ authorization: 'Bearer mi-token-jwt' })
    );
    mocks.getUser.mockResolvedValueOnce({
      data: { user: { id: 'user-bearer' } },
      error: null,
    });

    const authUser = await getAuthenticatedUser();
    expect(mocks.getUser).toHaveBeenCalledWith('mi-token-jwt');
    expect(authUser).toEqual({ userId: 'user-bearer', email: '' });

    // Header sin prefijo Bearer
    mocks.headers.mockResolvedValueOnce(
      new Headers({ authorization: 'Basic abc' })
    );
    mocks.getUser.mockResolvedValueOnce({
      data: { user: null },
      error: null,
    });
    expect(await getAuthenticatedUser()).toBeNull();

    // Helpers unauthorized y forbidden
    expect(unauthorized().status).toBe(401);
    expect(forbidden().status).toBe(403);
  });
});