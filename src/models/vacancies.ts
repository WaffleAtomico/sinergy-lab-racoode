import { pgTable, bigint, uuid, varchar, text, smallint, decimal, timestamp, boolean } from 'drizzle-orm/pg-core';

export const vacancies = pgTable('vacancies', {
  id: uuid('id').primaryKey(),
  projectId: bigint('project_id', { mode: 'number' }).notNull(),
  careerId: bigint('career_id', { mode: 'number' }),
  title: varchar('title', { length: 150 }).notNull(),
  description: text('description').notNull(),
  positionsTotal: smallint('positions_total').notNull(),
  hoursPerWeek: decimal('hours_per_week', { precision: 4, scale: 1 }).notNull(),
  collaborationType: varchar('collaboration_type', { length: 255 }).notNull(),
  isUrgent: boolean('is_urgent').notNull(),
  status: varchar('status', { length: 255 }).notNull().default('open'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});