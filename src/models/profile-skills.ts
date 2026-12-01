import { pgTable, bigint, uuid, primaryKey } from 'drizzle-orm/pg-core';

export const profileSkills = pgTable('profile_skills', {
  profile_id: uuid('profile_id').notNull(),
  skill_id: bigint('skill_id', { mode: 'number' }).notNull(),
}, (table) => [primaryKey({ columns: [table.profile_id, table.skill_id] })]);
