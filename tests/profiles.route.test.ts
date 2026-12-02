import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { authMock, serviceMock, student, admin } from './helpers/route-mocks';

vi.mock('../src/services/profile.service', () => ({
  ProfileService: vi.fn(function () {
    return serviceMock;
  }),
}));

import { GET, POST } from '../src/app/api/profiles/route';

const profile = {
  id: 'student-1',
  full_name: 'Student',
  career_id: 1,
  semester: 3,
  role: 'student',
  show_project_history: true,
  created_at: new Date(),
  updated_at: new Date(),
};

function request(url: string, body?: unknown) {
  return new NextRequest(url, {
    method: body ? 'POST' : 'GET',
    body: body ? JSON.stringify(body) : undefined,
    headers: body ? { 'content-type': 'application/json' } : undefined,
  });
}

describe('profiles route', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    serviceMock.getById.mockResolvedValue(profile);
    serviceMock.getAll.mockResolvedValue([profile]);
    serviceMock.create.mockResolvedValue(profile);
  });

  it('rejects unauthenticated reads', async () => {
    authMock.getAuthContext.mockResolvedValue(null);

    const response = await GET(request('http://localhost/api/profiles?id=student-1'));

    expect(response.status).toBe(401);
    expect(serviceMock.getById).not.toHaveBeenCalled();
  });

  it('lets a student read their own profile', async () => {
    authMock.getAuthContext.mockResolvedValue(student);

    const response = await GET(request('http://localhost/api/profiles?id=student-1'));

    expect(response.status).toBe(200);
    expect(serviceMock.getById).toHaveBeenCalledWith('student-1');
  });

  it('blocks a student from reading another profile', async () => {
    authMock.getAuthContext.mockResolvedValue(student);

    const response = await GET(request('http://localhost/api/profiles?id=someone-else'));

    expect(response.status).toBe(403);
    expect(serviceMock.getById).not.toHaveBeenCalled();
  });

  it('blocks a student from listing every profile', async () => {
    authMock.getAuthContext.mockResolvedValue(student);

    const response = await GET(request('http://localhost/api/profiles'));

    expect(response.status).toBe(403);
    expect(serviceMock.getAll).not.toHaveBeenCalled();
  });

  it('lets an admin list every profile', async () => {
    authMock.getAuthContext.mockResolvedValue(admin);

    const response = await GET(request('http://localhost/api/profiles'));

    expect(response.status).toBe(200);
    expect(serviceMock.getAll).toHaveBeenCalled();
  });

  it('rejects profile creation without a session', async () => {
    authMock.getAuthContext.mockResolvedValue(null);

    const response = await POST(
      request('http://localhost/api/profiles', { fullName: 'Student' })
    );

    expect(response.status).toBe(401);
    expect(serviceMock.create).not.toHaveBeenCalled();
  });

  it('rejects profile creation with a non-institutional email', async () => {
    authMock.getAuthContext.mockResolvedValue({
      ...student,
      email: 'student@gmail.com',
    });

    const response = await POST(
      request('http://localhost/api/profiles', { fullName: 'Student' })
    );

    expect(response.status).toBe(403);
    expect(serviceMock.create).not.toHaveBeenCalled();
  });

  it('forces the student role and own id when a student creates a profile', async () => {
    authMock.getAuthContext.mockResolvedValue(student);

    const response = await POST(
      request('http://localhost/api/profiles', {
        fullName: 'Student',
        role: 'admin',
      })
    );

    expect(response.status).toBe(201);
    expect(serviceMock.create).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'student-1', role: 'student' })
    );
  });

  it('blocks a student from creating a profile for someone else', async () => {
    authMock.getAuthContext.mockResolvedValue(student);

    const response = await POST(
      request('http://localhost/api/profiles', {
        id: 'someone-else',
        fullName: 'Other',
      })
    );

    expect(response.status).toBe(403);
    expect(serviceMock.create).not.toHaveBeenCalled();
  });
});
