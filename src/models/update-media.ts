import { pgTable, bigint, bigserial, varchar, text, timestamp } from 'drizzle-orm/pg-core';

export const updateMedia = pgTable('update_media', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  project_update_id: bigint('project_update_id', { mode: 'number' }).notNull(),
  storage_path: text('storage_path').notNull(),
  media_type: varchar('media_type', { length: 255 }).notNull(),
  caption: text('caption'),
  alt_text: text('alt_text'),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
