import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getMediaByProjectUpdate,
  getMediaById,
  createMedia,
  updateMedia,
  deleteMedia,
} from '../../src/repositories/update-media.repository';
import { createQuery, silenceConsoleError } from '../helpers/supabase-query';

const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));

vi.mock('../../src/lib/supabase', () => ({
  db: { from: mockFrom },
}));

const media = {
  id: 1,
  project_update_id: 7,
  storage_path: 'updates/7/photo.jpg',
  media_type: 'image' as const,
  caption: 'Progress',
  alt_text: 'Team working',
  created_at: '2026-01-01T00:00:00.000Z',
};

describe('update-media.repository', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('getMediaByProjectUpdate returns the media of an update', async () => {
    const query = createQuery({ data: [media], error: null });
    mockFrom.mockReturnValue(query);

    await expect(getMediaByProjectUpdate(7)).resolves.toEqual([media]);
    expect(mockFrom).toHaveBeenCalledWith('update_media');
    expect(query.eq).toHaveBeenCalledWith('project_update_id', 7);
  });

  it('getMediaByProjectUpdate falls back to an empty array on error', async () => {
    mockFrom.mockReturnValue(createQuery({ data: null, error: { message: 'boom' } }));
    const errorSpy = silenceConsoleError();

    await expect(getMediaByProjectUpdate(7)).resolves.toEqual([]);

    errorSpy.mockRestore();
  });

  it('getMediaById returns the matching media', async () => {
    const query = createQuery({ data: media, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getMediaById(1)).resolves.toEqual(media);
    expect(query.eq).toHaveBeenCalledWith('id', 1);
  });

  it('createMedia inserts the media and returns the row', async () => {
    const query = createQuery({ data: media, error: null });
    mockFrom.mockReturnValue(query);
    const input = {
      project_update_id: 7,
      storage_path: 'updates/7/photo.jpg',
      media_type: 'image' as const,
      caption: 'Progress',
      alt_text: 'Team working',
    };

    await expect(createMedia(input)).resolves.toEqual(media);
    expect(query.insert).toHaveBeenCalledWith(input);
  });

  it('updateMedia updates the row and returns it', async () => {
    const updated = { ...media, caption: 'Final' };
    const query = createQuery({ data: updated, error: null });
    mockFrom.mockReturnValue(query);

    await expect(updateMedia(1, { caption: 'Final' })).resolves.toEqual(updated);
    expect(query.update).toHaveBeenCalledWith({ caption: 'Final' });
    expect(query.eq).toHaveBeenCalledWith('id', 1);
  });

  it('updateMedia returns undefined on error', async () => {
    mockFrom.mockReturnValue(createQuery({ data: null, error: { message: 'boom' } }));
    const errorSpy = silenceConsoleError();

    await expect(updateMedia(1, { caption: 'Final' })).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('deleteMedia returns true when the row is deleted', async () => {
    const query = createQuery({ data: media, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteMedia(1)).resolves.toBe(true);
    expect(query.delete).toHaveBeenCalled();
    expect(query.eq).toHaveBeenCalledWith('id', 1);
  });

  it('deleteMedia returns false on error', async () => {
    mockFrom.mockReturnValue(createQuery({ data: null, error: { message: 'boom' } }));
    const errorSpy = silenceConsoleError();

    await expect(deleteMedia(1)).resolves.toBe(false);

    errorSpy.mockRestore();
  });
});
