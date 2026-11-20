import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getProfiles,
  getProfileById,
  createProfile,
  updateProfile,
  deleteProfile,
} from '../../src/repositories/profile.repository';
import { createQuery, silenceConsoleError } from '../helpers/supabase-query';

const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));

vi.mock('../../src/lib/supabase', () => ({
  db: { from: mockFrom },
}));

const profile = {
  id: 'profile-1',
  full_name: 'Ada Lovelace',
  career_id: 1,
  semester: 6,
  expected_graduation_date: new Date('2026-06-30'),
  role: 'student' as const,
  profile_photo_storage_path: 'profiles/photo.png',
  cv_storage_path: 'profiles/cv.pdf',
  show_project_history: true,
  created_at: new Date(),
  updated_at: new Date(),
};

describe('profile.repository', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('getProfiles returns every profile', async () => {
    const query = createQuery({ data: [profile], error: null });
    mockFrom.mockReturnValue(query);

    await expect(getProfiles()).resolves.toEqual([profile]);
    expect(mockFrom).toHaveBeenCalledWith('profiles');
  });

  it('getProfiles returns an empty array on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getProfiles()).resolves.toEqual([]);

    errorSpy.mockRestore();
  });

  it('getProfileById returns the matching profile', async () => {
    const query = createQuery({ data: profile, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getProfileById('profile-1')).resolves.toEqual(profile);
    expect(query.eq).toHaveBeenCalledWith('id', 'profile-1');
  });

  it('getProfileById returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getProfileById('profile-1')).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('createProfile inserts the payload and returns the created row', async () => {
    const query = createQuery({ data: profile, error: null });
    mockFrom.mockReturnValue(query);
    const { created_at, updated_at, ...payload } = profile;

    await expect(createProfile(payload)).resolves.toEqual(profile);
    expect(query.insert).toHaveBeenCalledWith(payload);
  });

  it('createProfile throws when the insert fails', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(
      createProfile({
        id: 'profile-1',
        full_name: 'Ada Lovelace',
        career_id: 1,
        semester: 6,
        role: 'student',
        show_project_history: true,
      })
    ).rejects.toThrow('Error creating profile');

    errorSpy.mockRestore();
  });

  it('updateProfile updates the row and returns it', async () => {
    const updated = { ...profile, full_name: 'Ada Byron' };
    const query = createQuery({ data: updated, error: null });
    mockFrom.mockReturnValue(query);

    await expect(updateProfile('profile-1', { full_name: 'Ada Byron' })).resolves.toEqual(updated);
    expect(query.update).toHaveBeenCalledWith({ full_name: 'Ada Byron' });
    expect(query.eq).toHaveBeenCalledWith('id', 'profile-1');
  });

  it('updateProfile returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(updateProfile('profile-1', { full_name: 'Ada Byron' })).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('deleteProfile returns true when a row was deleted', async () => {
    const query = createQuery({ data: profile, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteProfile('profile-1')).resolves.toBe(true);
  });

  it('deleteProfile returns false when no row was deleted', async () => {
    const query = createQuery({ data: null, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteProfile('profile-1')).resolves.toBe(false);
  });

  it('deleteProfile returns false on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(deleteProfile('profile-1')).resolves.toBe(false);

    errorSpy.mockRestore();
  });
});
