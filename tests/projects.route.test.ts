import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { authMock, serviceMock, student, admin } from './helpers/route-mocks';

vi.mock('../src/lib/supabase', () => ({
  db: {
    from: vi.fn(),
  },
}));

vi.mock('../src/services/project.service', () => ({
  ProjectService: vi.fn(function () {
    return serviceMock;
  }),
}));

import { GET, POST } from '../src/app/api/projects/route';
import { PATCH, DELETE } from '../src/app/api/projects/[id]/route';

const project = {
  id: 1,
  title: 'Project',
  description: 'Description',
  objective: 'Objective',
  estimatedDurationMonths: 6,
  created_by: 'student-1',
  moderationStatus: 'pending',
  projectStatus: null,
  reviewedBy: null,
  reviewedAt: null,
  rejectionReason: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const idParams = { params: Promise.resolve({ id: '1' }) };

function request(url: string, method: string, body?: unknown) {
  return new NextRequest(url, {
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers: body ? { 'content-type': 'application/json' } : undefined,
  });
}

const validProjectBody = {
  title: 'New Project',
  description: 'Description',
  objective: 'Objective',
  estimatedDurationMonths: 6,
};

describe('projects route', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    serviceMock.getAll.mockResolvedValue([project]);
    serviceMock.getById.mockResolvedValue(project);
    serviceMock.create.mockResolvedValue(project);
    serviceMock.update.mockResolvedValue(project);
    serviceMock.delete.mockResolvedValue(true);
  });

  it('allows public project reads', async () => {
    const response = await GET(request('http://localhost/api/projects', 'GET'));

    expect(response.status).toBe(200);
    expect(serviceMock.getAll).toHaveBeenCalled();
  });

  it('rejects unauthenticated project creation', async () => {
    authMock.getAuthContext.mockResolvedValue(null);

    const response = await POST(
      request('http://localhost/api/projects', 'POST', validProjectBody)
    );

    expect(response.status).toBe(401);
    expect(serviceMock.create).not.toHaveBeenCalled();
  });

  it('forces the authenticated owner on project creation', async () => {
    authMock.getAuthContext.mockResolvedValue(student);

    const response = await POST(
      request('http://localhost/api/projects', 'POST', {
        ...validProjectBody,
        createdBy: 'someone-else',
        moderationStatus: 'approved',
      })
    );

    expect(response.status).toBe(201);
    expect(serviceMock.create).toHaveBeenCalledWith(
      expect.objectContaining({ createdBy: 'student-1' })
    );
    expect(serviceMock.create.mock.calls[0][0]).not.toHaveProperty('moderationStatus');
  });

  it('rejects unauthenticated project updates', async () => {
    authMock.getAuthContext.mockResolvedValue(null);

    const response = await PATCH(
      request('http://localhost/api/projects/1', 'PATCH', { title: 'Updated' }),
      idParams
    );

    expect(response.status).toBe(401);
    expect(serviceMock.update).not.toHaveBeenCalled();
  });

  it('blocks a student from moderating another project', async () => {
    authMock.getAuthContext.mockResolvedValue({
      ...student,
      userId: 'student-2',
    });

    const response = await PATCH(
      request('http://localhost/api/projects/1', 'PATCH', { title: 'Updated' }),
      idParams
    );

    expect(response.status).toBe(403);
    expect(serviceMock.update).not.toHaveBeenCalled();
  });

  it('lets the owner edit but not moderate their own project', async () => {
    authMock.getAuthContext.mockResolvedValue(student);

    const response = await PATCH(
      request('http://localhost/api/projects/1', 'PATCH', {
        title: 'Updated',
        moderationStatus: 'approved',
      }),
      idParams
    );

    expect(response.status).toBe(200);
    const update = serviceMock.update.mock.calls[0][1];
    expect(update.title).toBe('Updated');
    expect(update).not.toHaveProperty('moderationStatus');
  });

  it('lets an admin approve a project', async () => {
    authMock.getAuthContext.mockResolvedValue(admin);

    const response = await PATCH(
      request('http://localhost/api/projects/1', 'PATCH', {
        moderationStatus: 'approved',
      }),
      idParams
    );

    expect(response.status).toBe(200);
    expect(serviceMock.update).toHaveBeenCalledWith(
      1,
      expect.objectContaining({
        moderationStatus: 'approved',
        reviewedBy: 'admin-1',
        reviewedAt: expect.any(Date),
      })
    );
  });

  it('blocks a student from deleting a project', async () => {
    authMock.getAuthContext.mockResolvedValue(student);

    const response = await DELETE(
      request('http://localhost/api/projects/1', 'DELETE'),
      idParams
    );

    expect(response.status).toBe(403);
    expect(serviceMock.delete).not.toHaveBeenCalled();
  });

  it('lets an admin delete a project', async () => {
    authMock.getAuthContext.mockResolvedValue(admin);

    const response = await DELETE(
      request('http://localhost/api/projects/1', 'DELETE'),
      idParams
    );

    expect(response.status).toBe(204);
    expect(serviceMock.delete).toHaveBeenCalledWith(1);
  });
});
