import { pgTable, varchar, text, timestamp, bigint, bigserial, uuid } from 'drizzle-orm/pg-core';

export const projectUpdates = pgTable('project_updates', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  project_id: bigint('project_id', { mode: 'number' }).notNull(),
  created_by: uuid('created_by').notNull(),
  title: varchar('title', { length: 180 }).notNull(),
  content: text('content').notNull(),
  update_type: varchar('update_type', { length: 255 }).notNull().default('progress'),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
