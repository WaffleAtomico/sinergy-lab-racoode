import { pgTable, bigint, varchar, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const updateMedia = pgTable('update_media', {
  id: uuid('id').primaryKey(),
  projectUpdateId: bigint('project_update_id', { mode: 'number' }).notNull(),
  storagePath: text('storage_path').notNull(),
  mediaType: varchar('media_type', { length: 255 }).notNull(),
  caption: text('caption'),
  altText: text('alt_text'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});