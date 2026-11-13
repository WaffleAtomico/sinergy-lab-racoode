import { pgTable, timestamp, bigint, uuid } from 'drizzle-orm/pg-core';

export const projectMembers = pgTable('project_members', {
  projectId: bigint('project_id', { mode: 'number' }).notNull(),
  profileId: uuid('profile_id').notNull(),
  joinedAt: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
  leftAt: timestamp('left_at', { withTimezone: true }),
});