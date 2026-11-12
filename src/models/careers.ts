import { pgTable,bigint, varchar, uuid } from 'drizzle-orm/pg-core';

export const careers = pgTable('careers', {
  id: uuid('id').primaryKey(),
  name: varchar('name', { length: 150 }).notNull(),
});