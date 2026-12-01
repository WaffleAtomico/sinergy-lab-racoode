import { pgTable, bigserial, varchar } from 'drizzle-orm/pg-core';

export const skills = pgTable('skills', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
});
