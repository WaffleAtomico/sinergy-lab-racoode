import { pgTable, bigint, primaryKey } from 'drizzle-orm/pg-core';

export const projectTopics = pgTable('project_topics', {
  project_id: bigint('project_id', { mode: 'number' }).notNull(),
  topic_id: bigint('topic_id', { mode: 'number' }).notNull(),
}, (table) => [primaryKey({ columns: [table.project_id, table.topic_id] })]);
