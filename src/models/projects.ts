import { pgTable, varchar, text, smallint, timestamp, uuid, bigserial } from 'drizzle-orm/pg-core';

export const projects = pgTable('projects', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  title: varchar('title', { length: 180 }).notNull(),
  description: text('description', {}).notNull(),
  objective: text('objective', {}).notNull(),
  estimatedDurationMonths: smallint('estimated_duration_months').notNull(),
  createdBy: uuid('created_by').notNull(),
  moderationStatus: varchar('moderation_status', { length: 255 }).notNull().default('pending'),
  projectStatus: varchar('project_status', { length: 255 }),
  reviewedBy: uuid('reviewed_by'),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  rejectionReason: text('rejection_reason', {}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const Project = projects;
export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;