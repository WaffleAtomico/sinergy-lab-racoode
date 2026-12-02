import { pgTable, varchar, text, smallint, timestamp, uuid, bigserial } from 'drizzle-orm/pg-core';

export const projects = pgTable('projects', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  title: varchar('title', { length: 180 }).notNull(),
  description: text('description', {}).notNull(),
  objective: text('objective', {}).notNull(),
  estimated_duration_months: smallint('estimated_duration_months').notNull(),
  created_by: uuid('created_by').notNull(),
  moderation_status: varchar('moderation_status', { length: 255 }).notNull().default('pending'),
  project_status: varchar('project_status', { length: 255 }),
  reviewed_by: uuid('reviewed_by'),
  reviewed_at: timestamp('reviewed_at', { withTimezone: true }),
  rejection_reason: text('rejection_reason', {}),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const Project = projects;
export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;