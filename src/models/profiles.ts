import { pgTable, varchar, smallint, date, boolean, timestamp, text, bigint, uuid } from 'drizzle-orm/pg-core';

import { pgTable, varchar, smallint, date, boolean, timestamp, text, bigint, uuid } from 'drizzle-orm/pg-core';

export const profiles = pgTable('profiles', {
  id: uuid('id').primaryKey().notNull(),
  full_name: varchar('full_name', { length: 150 }).notNull(),
  career_id: bigint('career_id', { mode: 'number' }),
  semester: smallint('semester').notNull(),
  expected_graduation_date: date('expected_graduation_date', { mode: 'date' }),
  role: varchar('role', { length: 255 }).notNull().default('student'),
  profile_photo_storage_path: text('profile_photo_storage_path'),
  cv_storage_path: text('cv_storage_path'),
  show_project_history: boolean('show_project_history').notNull().default(true),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});