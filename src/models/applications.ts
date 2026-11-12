import { pgTable, bigserial, varchar, text, timestamp, bigint, uuid } from 'drizzle-orm/pg-core';

export const applications = pgTable('applications', {
  id: uuid('id').primaryKey(),
  vacancyId: bigint('vacancy_id', { mode: 'number' }).notNull(),
  applicantId: uuid('applicant_id').notNull(),
  status: varchar('status', { length: 255 }).notNull().default('pending'),
  message: text('message'),
  reviewedBy: uuid('reviewed_by'),
  appliedAt: timestamp('applied_at', { withTimezone: true }).notNull().defaultNow(),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
});