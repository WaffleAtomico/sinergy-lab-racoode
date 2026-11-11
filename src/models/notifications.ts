import { pgTable, varchar, text, timestamp, uuid, bigint } from 'drizzle-orm/pg-core';

export const notifications = pgTable('notifications', {
  id: uuid('id').primaryKey(),
  recipientId: uuid('recipient_id').notNull(),
  notificationType: varchar('notification_type', { length: 50 }).notNull(),
  title: varchar('title', { length: 180 }).notNull(),
  message: text('message').notNull(),
  readAt: timestamp('read_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});