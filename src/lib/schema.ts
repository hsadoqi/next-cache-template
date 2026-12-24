// lib/schema.ts
import { user } from '@/server/db/schema/auth'
import { index, pgTable, text, timestamp } from 'drizzle-orm/pg-core'
export * from './auth-schema'

export const project = pgTable(
  'project',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    ownerId: text('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('project_ownerId_idx').on(table.ownerId)],
)
