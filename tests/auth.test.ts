import { describe, it, expect, vi, beforeEach } from 'vitest';

const mocks = vi.hoisted(() => ({
  getClaims: vi.fn(),
  getProfileById: vi.fn(),
}));

vi.mock('../src/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { getClaims: mocks.getClaims } }),
}));

vi.mock('../src/repositories/profile.repository', () => ({
  getProfileById: mocks.getProfileById,
}));

import { getAuthContext } from '../src/lib/auth';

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
  });

  it('returns the user and profile for a valid token', async () => {
    mocks.getClaims.mockResolvedValue({
      data: { claims: { sub: 'user-1', email: 'oscar.penilla@iteso.mx' } },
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
    mocks.getClaims.mockResolvedValue({
      data: null,
      error: new Error('invalid token'),
    });

    await expect(getAuthContext()).resolves.toBeNull();
    expect(mocks.getProfileById).not.toHaveBeenCalled();
  });

  it('returns null when the user has no profile', async () => {
    mocks.getClaims.mockResolvedValue({
      data: { claims: { sub: 'user-1', email: 'oscar.penilla@iteso.mx' } },
      error: null,
    });
    mocks.getProfileById.mockResolvedValue(undefined);

    await expect(getAuthContext()).resolves.toBeNull();
  });
});
