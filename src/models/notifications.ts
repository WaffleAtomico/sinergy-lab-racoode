import { pgTable, varchar, text, timestamp, bigserial, uuid } from 'drizzle-orm/pg-core';

export const notifications = pgTable('notifications', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  recipient_id: uuid('recipient_id').notNull(),
  notification_type: varchar('notification_type', { length: 50 }).notNull(),
  title: varchar('title', { length: 180 }).notNull(),
  message: text('message').notNull(),
  read_at: timestamp('read_at', { withTimezone: true }),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
