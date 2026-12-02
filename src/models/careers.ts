import { pgTable, varchar, bigserial } from 'drizzle-orm/pg-core';

export const careers = pgTable('careers', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  name: varchar('name', { length: 150 }).notNull(),
});
