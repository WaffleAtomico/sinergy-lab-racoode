import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ProfileService } from '../../src/services/profile.service';
import * as profileRepository from '../../src/repositories/profile.repository';

vi.mock('../../src/repositories/profile.repository', () => ({
  getProfiles: vi.fn(),
  getProfileById: vi.fn(),
  createProfile: vi.fn(),
  updateProfile: vi.fn(),
  deleteProfile: vi.fn(),
}));

const mocked = vi.mocked(profileRepository);

describe('ProfileService', () => {
  const service = new ProfileService();

  const profileInput = {
    id: 'profile-1',
    fullName: 'Ada Lovelace',
    careerId: 1,
    semester: 6,
    expectedGraduationDate: '2026-06-30',
    role: 'student' as const,
    profilePhotoStoragePath: 'profiles/photo.png',
    cvStoragePath: 'profiles/cv.pdf',
    showProjectHistory: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getAll returns every profile', async () => {
    mocked.getProfiles.mockResolvedValue([]);

    await expect(service.getAll()).resolves.toEqual([]);
  });

  it('getById returns the matching profile', async () => {
    mocked.getProfileById.mockResolvedValue(undefined);

    await expect(service.getById('profile-1')).resolves.toBeUndefined();
    expect(mocked.getProfileById).toHaveBeenCalledWith('profile-1');
  });

  it('create maps the DTO to the repository snake_case shape', async () => {
    mocked.createProfile.mockResolvedValue({} as never);

    await service.create(profileInput);

    expect(mocked.createProfile).toHaveBeenCalledWith({
      id: 'profile-1',
      full_name: 'Ada Lovelace',
      career_id: 1,
      semester: 6,
      expected_graduation_date: new Date('2026-06-30'),
      role: 'student',
      profile_photo_storage_path: 'profiles/photo.png',
      cv_storage_path: 'profiles/cv.pdf',
      show_project_history: true,
    });
  });

  it('update forwards the partial profile to the repository', async () => {
    const partial = { full_name: 'Ada Byron' };
    mocked.updateProfile.mockResolvedValue({} as never);

    await service.update('profile-1', partial);

    expect(mocked.updateProfile).toHaveBeenCalledWith('profile-1', partial);
  });

  it('delete returns the repository result', async () => {
    mocked.deleteProfile.mockResolvedValue(true);

    await expect(service.delete('profile-1')).resolves.toBe(true);
    expect(mocked.deleteProfile).toHaveBeenCalledWith('profile-1');
  });

  it('propagates repository errors', async () => {
    mocked.getProfiles.mockRejectedValue(new Error('connection lost'));

    await expect(service.getAll()).rejects.toThrow('connection lost');
  });
});
