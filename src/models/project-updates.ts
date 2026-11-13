import { pgTable, varchar, text, timestamp, bigint, uuid } from 'drizzle-orm/pg-core';

export const projectUpdates = pgTable('project_updates', {
  id: uuid('id').primaryKey(),
  projectId: bigint('project_id', { mode: 'number' }).notNull(),
  createdBy: uuid('created_by').notNull(),
  title: varchar('title', { length: 180 }).notNull(),
  content: text('content').notNull(),
  updateType: varchar('update_type', { length: 255 }).notNull().default('progress'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});