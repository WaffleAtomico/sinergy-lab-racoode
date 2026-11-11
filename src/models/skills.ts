import { pgTable, uuid, varchar } from 'drizzle-orm/pg-core';

export const skills = pgTable('skills', {
  id: uuid('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
});