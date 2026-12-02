import { pgTable, timestamp, bigint, uuid, primaryKey } from 'drizzle-orm/pg-core';

export const projectMembers = pgTable('project_members', {
  project_id: bigint('project_id', { mode: 'number' }).notNull(),
  profile_id: uuid('profile_id').notNull(),
  joined_at: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
  left_at: timestamp('left_at', { withTimezone: true }),
}, (table) => [primaryKey({ columns: [table.project_id, table.profile_id] })]);
