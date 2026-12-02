import { pgTable, bigint, primaryKey } from 'drizzle-orm/pg-core';

export const vacancySkills = pgTable('vacancy_skills', {
  vacancy_id: bigint('vacancy_id', { mode: 'number' }).notNull(),
  skill_id: bigint('skill_id', { mode: 'number' }).notNull(),
}, (table) => [primaryKey({ columns: [table.vacancy_id, table.skill_id] })]);
