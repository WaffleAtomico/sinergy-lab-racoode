import { pgTable, bigserial, varchar } from 'drizzle-orm/pg-core';

export const topics = pgTable('topics', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
});
