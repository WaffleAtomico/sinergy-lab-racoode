import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import * as projectsRoute from '../src/app/api/projects/route';
import * as vacanciesRoute from '../src/app/api/vacancies/route';
import * as profilesRoute from '../src/app/api/profiles/route';
import * as applicationsRoute from '../src/app/api/applications/route';
import * as notificationsRoute from '../src/app/api/notifications/route';
import * as projectMembersRoute from '../src/app/api/project-members/route';
import * as projectUpdatesRoute from '../src/app/api/project-updates/route';
import * as projectRepository from '../src/repositories/project.repository';
import * as vacancyRepository from '../src/repositories/vacancy.repository';
import * as profileRepository from '../src/repositories/profile.repository';
import * as applicationRepository from '../src/repositories/application.repository';
import * as notificationRepository from '../src/repositories/notification.repository';
import * as projectMemberRepository from '../src/repositories/project-member.repository';
import * as projectUpdateRepository from '../src/repositories/project-update.repository';
import * as auth from '../src/lib/auth';

vi.mock('../src/lib/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/lib/auth')>();

  return {
    ...actual,
    getAuthContext: vi.fn(),
  };
});

vi.mock('../src/lib/supabase', () => ({
  db: {
    from: vi.fn(),
  },
}));

vi.mock('../src/lib/supabase', () => ({
  db: {
    from: vi.fn(),
  },
}));

vi.mock('../src/repositories/project.repository', () => ({
  getProjects: vi.fn(),
  getProjectById: vi.fn(),
  createProject: vi.fn(),
  updateProject: vi.fn(),
  deleteProject: vi.fn(),
}));

vi.mock('../src/repositories/vacancy.repository', () => ({
  getAllVacancies: vi.fn(),
  getVacanciesByProject: vi.fn(),
  getVacancyById: vi.fn(),
  createVacancy: vi.fn(),
  updateVacancy: vi.fn(),
  deleteVacancy: vi.fn(),
}));

vi.mock('../src/repositories/profile.repository', () => ({
  getProfiles: vi.fn(),
  getProfileById: vi.fn(),
  createProfile: vi.fn(),
  updateProfile: vi.fn(),
  deleteProfile: vi.fn(),
}));

vi.mock('../src/repositories/application.repository', () => ({
  getApplicationsByVacancy: vi.fn(),
  getApplicationById: vi.fn(),
  createApplication: vi.fn(),
  updateApplication: vi.fn(),
  deleteApplication: vi.fn(),
}));

vi.mock('../src/repositories/notification.repository', () => ({
  getNotificationsByRecipient: vi.fn(),
  markNotificationAsRead: vi.fn(),
  createNotification: vi.fn(),
}));

vi.mock('../src/repositories/project-member.repository', () => ({
  getProjectMembersByProject: vi.fn(),
  getProjectMemberByProjectAndProfile: vi.fn(),
  addProjectMember: vi.fn(),
  removeProjectMember: vi.fn(),
}));

vi.mock('../src/repositories/project-update.repository', () => ({
  getProjectUpdatesByProject: vi.fn(),
  createProjectUpdate: vi.fn(),
  deleteProjectUpdate: vi.fn(),
}));

function request(path: string, method: string, body?: unknown): NextRequest {
  return new NextRequest(`http://localhost${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function malformedRequest(path: string, method: string): NextRequest {
  return new NextRequest(`http://localhost${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: '{"broken":',
  });
}

const profileId = '11111111-1111-4111-8111-111111111111';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('PATCH and DELETE /api/projects', () => {
  it('patches a project', async () => {
    const updated = { id: 1, title: 'Renamed' };
    vi.mocked(projectRepository.updateProject).mockResolvedValue(updated as never);

    const response = await projectsRoute.PATCH(
      request('/api/projects?id=1', 'PATCH', { title: 'Renamed' })
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(updated);
    expect(projectRepository.updateProject).toHaveBeenCalledWith(1, { title: 'Renamed' });
  });

  it('drops protected fields from the update body', async () => {
    const updated = { id: 1, title: 'Renamed' };
    vi.mocked(projectRepository.updateProject).mockResolvedValue(updated as never);

    const response = await projectsRoute.PATCH(
      request('/api/projects?id=1', 'PATCH', {
        id: 99,
        title: 'Renamed',
        created_by: '22222222-2222-4222-8222-222222222222',
        created_at: 'ignored',
        updated_at: 'ignored',
      })
    );

    expect(response.status).toBe(200);
    expect(projectRepository.updateProject).toHaveBeenCalledWith(1, { title: 'Renamed' });
  });

  it('rejects malformed JSON with 400', async () => {
    const response = await projectsRoute.PATCH(malformedRequest('/api/projects?id=1', 'PATCH'));

    expect(response.status).toBe(400);
    expect(projectRepository.updateProject).not.toHaveBeenCalled();
  });

  it('rejects a missing id', async () => {
    const response = await projectsRoute.PATCH(request('/api/projects', 'PATCH', {}));

    expect(response.status).toBe(400);
    expect(projectRepository.updateProject).not.toHaveBeenCalled();
  });

  it('returns 404 when the project does not exist', async () => {
    vi.mocked(projectRepository.updateProject).mockResolvedValue(undefined);

    const response = await projectsRoute.PATCH(
      request('/api/projects?id=99', 'PATCH', { title: 'Renamed' })
    );

    expect(response.status).toBe(404);
  });

  it('deletes a project', async () => {
    vi.mocked(projectRepository.deleteProject).mockResolvedValue(true);

    const response = await projectsRoute.DELETE(request('/api/projects?id=1', 'DELETE'));

    expect(response.status).toBe(200);
    expect(projectRepository.deleteProject).toHaveBeenCalledWith(1);
  });
});

describe('PATCH and DELETE /api/vacancies', () => {
  it('patches only mutable vacancy fields', async () => {
    const updated = { id: 2, title: 'Renamed', status: 'closed' };
    vi.mocked(vacancyRepository.updateVacancy).mockResolvedValue(updated as never);

    const response = await vacanciesRoute.PATCH(
      request('/api/vacancies?id=2', 'PATCH', {
        id: 99,
        created_at: 'ignored',
        title: 'Renamed',
        status: 'closed',
      })
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(updated);
    expect(vacancyRepository.updateVacancy).toHaveBeenCalledWith(2, {
      title: 'Renamed',
      status: 'closed',
    });
  });

  it('deletes a vacancy', async () => {
    vi.mocked(vacancyRepository.deleteVacancy).mockResolvedValue(true);

    const response = await vacanciesRoute.DELETE(request('/api/vacancies?id=2', 'DELETE'));

    expect(response.status).toBe(200);
    expect(vacancyRepository.deleteVacancy).toHaveBeenCalledWith(2);
  });


  it('returns 409 when the vacancy has related records', async () => {
    vi.mocked(vacancyRepository.deleteVacancy)
      .mockResolvedValueOnce('conflict');

    const response = await vacanciesRoute.DELETE(
      request('/api/vacancies?id=4', 'DELETE')
    );

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toEqual({
      message: 'Cannot delete vacancy with related records',
    });
  });

  it('returns 404 when the vacancy does not exist', async () => {
    vi.mocked(vacancyRepository.deleteVacancy)
      .mockResolvedValueOnce(false);

    const response = await vacanciesRoute.DELETE(
      request('/api/vacancies?id=99', 'DELETE')
    );

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({
      message: 'Vacancy not found',
    });
  });

  it('returns 500 when an unexpected error occurs', async () => {
    vi.mocked(vacancyRepository.deleteVacancy)
      .mockRejectedValueOnce(new Error('Database error'));

    const response = await vacanciesRoute.DELETE(
      request('/api/vacancies?id=4', 'DELETE')
    );

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      message: 'Internal server error',
    });
  });

});

describe('PATCH /api/profiles', () => {
  it('patches a profile without letting the body change its id', async () => {
    const updated = { id: profileId, full_name: 'Renamed' };
    vi.mocked(profileRepository.updateProfile).mockResolvedValue(updated as never);

    const response = await profilesRoute.PATCH(
      request(`/api/profiles?id=${profileId}`, 'PATCH', {
        id: '22222222-2222-4222-8222-222222222222',
        full_name: 'Renamed',
      })
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(updated);
    expect(profileRepository.updateProfile).toHaveBeenCalledWith(profileId, {
      full_name: 'Renamed',
    });
  });

  it('rejects a non uuid id', async () => {
    const response = await profilesRoute.PATCH(
      request('/api/profiles?id=not-a-uuid', 'PATCH', { full_name: 'Renamed' })
    );

    expect(response.status).toBe(400);
  });

  it('drops role and timestamps from the update body', async () => {
    const updated = { id: profileId, full_name: 'Renamed' };
    vi.mocked(profileRepository.updateProfile).mockResolvedValue(updated as never);

    const response = await profilesRoute.PATCH(
      request(`/api/profiles?id=${profileId}`, 'PATCH', {
        full_name: 'Renamed',
        role: 'admin',
        created_at: 'ignored',
        updated_at: 'ignored',
      })
    );

    expect(response.status).toBe(200);
    expect(profileRepository.updateProfile).toHaveBeenCalledWith(profileId, {
      full_name: 'Renamed',
    });
  });

  it('rejects malformed JSON with 400', async () => {
    const response = await profilesRoute.PATCH(
      malformedRequest(`/api/profiles?id=${profileId}`, 'PATCH')
    );

    expect(response.status).toBe(400);
    expect(profileRepository.updateProfile).not.toHaveBeenCalled();
  });
});

describe('PATCH /api/applications', () => {
  it('patches an application', async () => {
    const updated = { id: 3, status: 'accepted' };
    vi.mocked(applicationRepository.updateApplication).mockResolvedValue(updated as never);

    const response = await applicationsRoute.PATCH(
      request('/api/applications?id=3', 'PATCH', { status: 'accepted' })
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(updated);
    expect(applicationRepository.updateApplication).toHaveBeenCalledWith(3, {
      status: 'accepted',
    });
  });
});

describe('PATCH /api/notifications', () => {
  it('marks a notification as read', async () => {
    const updated = { id: 4, read_at: '2026-01-01T00:00:00.000Z' };
    vi.mocked(notificationRepository.markNotificationAsRead).mockResolvedValue(updated as never);

    const response = await notificationsRoute.PATCH(
      request('/api/notifications?id=4', 'PATCH', {
        readAt: '2026-01-01T00:00:00.000Z',
      })
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(updated);
    expect(notificationRepository.markNotificationAsRead).toHaveBeenCalledWith(
      4,
      '2026-01-01T00:00:00.000Z'
    );
  });

  it('uses the current time when no readAt is sent', async () => {
    vi.mocked(notificationRepository.markNotificationAsRead).mockResolvedValue({} as never);

    const response = await notificationsRoute.PATCH(
      request('/api/notifications?id=4', 'PATCH')
    );

    expect(response.status).toBe(200);
    const readAt = vi.mocked(notificationRepository.markNotificationAsRead).mock.calls[0][1];
    expect(Number.isNaN(Date.parse(readAt))).toBe(false);
  });

  it('rejects an invalid readAt with 400', async () => {
    const response = await notificationsRoute.PATCH(
      request('/api/notifications?id=4', 'PATCH', { readAt: 'not-a-date' })
    );

    expect(response.status).toBe(400);
    expect(notificationRepository.markNotificationAsRead).not.toHaveBeenCalled();
  });
});


describe('POST /api/project-members', () => {
  it('returns 409 when the user is already a member of the project', async () => {
    vi.mocked(auth.getAuthContext).mockResolvedValueOnce({
      userId: profileId,
      email: 'test@example.com',
      role: 'admin',
      profile: {
        id: profileId,
        role: 'admin',
      } as never,
    });

    vi.mocked(projectRepository.getProjectById).mockResolvedValueOnce({
      id: 1,
      created_by: profileId,
    } as never);

    vi.mocked(
      projectMemberRepository.getProjectMemberByProjectAndProfile
    ).mockResolvedValue({
      project_id: 1,
      profile_id: profileId,
      joined_at: '2026-01-01T00:00:00.000Z',
    });

    const response = await projectMembersRoute.POST(
      request('/api/project-members', 'POST', {
        projectId: 1,
        profileId,
      })
    );

    expect(response.status).toBe(409);

    await expect(response.json()).resolves.toEqual({
      message: 'User is already a member of this project',
    });

    expect(
      projectMemberRepository.addProjectMember
    ).not.toHaveBeenCalled();
  });
});


describe('DELETE /api/project-members', () => {
  it('removes a project member', async () => {
    const removed = { project_id: 1, profile_id: profileId, left_at: '2026-01-01T00:00:00.000Z' };
    vi.mocked(projectMemberRepository.removeProjectMember).mockResolvedValue(removed as never);

    const response = await projectMembersRoute.DELETE(
      request(`/api/project-members?projectId=1&profileId=${profileId}`, 'DELETE')
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ message: 'Project member removed' });
    expect(projectMemberRepository.removeProjectMember).toHaveBeenCalledWith(1, profileId);
  });

  it('rejects missing identifiers', async () => {
    const response = await projectMembersRoute.DELETE(
      request('/api/project-members?projectId=1', 'DELETE')
    );

    expect(response.status).toBe(400);
    expect(projectMemberRepository.removeProjectMember).not.toHaveBeenCalled();
  });
});

describe('DELETE /api/project-updates', () => {
  it('deletes a project update', async () => {
    vi.mocked(projectUpdateRepository.deleteProjectUpdate).mockResolvedValue(true);

    const response = await projectUpdatesRoute.DELETE(
      request('/api/project-updates?id=5', 'DELETE')
    );

    expect(response.status).toBe(200);
    expect(projectUpdateRepository.deleteProjectUpdate).toHaveBeenCalledWith(5);
  });
});
