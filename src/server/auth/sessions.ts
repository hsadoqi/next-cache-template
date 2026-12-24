// src/server/auth/session.ts
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import 'server-only'
import { auth } from './auth'

export type CurrentUser = { id: string; name: string }

export async function getCurrentUser(): Promise<CurrentUser> {
  'use cache: private'
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect('/login')
  return { id: session.user.id, name: session.user.name }
}
