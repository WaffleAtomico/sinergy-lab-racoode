import { vi } from 'vitest';

export const authMock = {
  getAuthContext: vi.fn(),
  getAuthenticatedUser: vi.fn(),
};

export const serviceMock = {
  getAll: vi.fn(),
  getById: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};

// Import this helper before the route modules so the auth mock is registered first.
vi.mock('@/src/lib/auth', async () => {
  const { NextResponse } = await import('next/server');
  return {
    getAuthContext: authMock.getAuthContext,
    getAuthenticatedUser: authMock.getAuthenticatedUser,
    unauthorized: () => NextResponse.json({ message: 'Unauthorized' }, { status: 401 }),
    forbidden: () => NextResponse.json({ message: 'Forbidden' }, { status: 403 }),
  };
});

export const student = {
  userId: 'student-1',
  email: 'student@iteso.mx',
  role: 'student',
  profile: { id: 'student-1', role: 'student' },
};

export const admin = {
  userId: 'admin-1',
  email: 'admin@iteso.mx',
  role: 'admin',
  profile: { id: 'admin-1', role: 'admin' },
};