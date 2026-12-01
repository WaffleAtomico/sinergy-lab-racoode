import { pgTable, varchar, text, timestamp, bigint, bigserial, uuid } from 'drizzle-orm/pg-core';

export const applications = pgTable('applications', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  vacancy_id: bigint('vacancy_id', { mode: 'number' }).notNull(),
  applicant_id: uuid('applicant_id').notNull(),
  status: varchar('status', { length: 255 }).notNull().default('pending'),
  message: text('message'),
  reviewed_by: uuid('reviewed_by'),
  applied_at: timestamp('applied_at', { withTimezone: true }).notNull().defaultNow(),
  reviewed_at: timestamp('reviewed_at', { withTimezone: true }),
});
