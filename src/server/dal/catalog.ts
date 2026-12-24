// // src/server/dal/catalog.ts (illustrative)
// import 'server-only'
// import { cacheLife, cacheTag } from 'next/cache'
// import { db } from '@/server/db/client'
// import { jobStatuses } from '@/server/db/schema/catalog'

// export async function listJobStatuses() {
//   'use cache'
//   cacheLife('days')
//   cacheTag('job-statuses')
//   return db.select({ id: jobStatuses.id, label: jobStatuses.label }).from(jobStatuses)
// }

// In an admin Server Action after changing statuses:
// revalidateTag('job-statuses', 'max')
