import { pgTable, bigint, bigserial, varchar, text, smallint, decimal, timestamp, boolean } from 'drizzle-orm/pg-core';

export const vacancies = pgTable('vacancies', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  project_id: bigint('project_id', { mode: 'number' }).notNull(),
  career_id: bigint('career_id', { mode: 'number' }),
  title: varchar('title', { length: 150 }).notNull(),
  description: text('description').notNull(),
  positions_total: smallint('positions_total').notNull(),
  hours_per_week: decimal('hours_per_week', { precision: 4, scale: 1 }).notNull(),
  collaboration_type: varchar('collaboration_type', { length: 255 }).notNull(),
  is_urgent: boolean('is_urgent').notNull(),
  status: varchar('status', { length: 255 }).notNull().default('open'),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
