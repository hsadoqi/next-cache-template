import { LoadingState } from '@/components/feedback/loading-state'
import { requireAdmin } from '@/server/auth/sessions'
import type { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = { title: 'Admin' }

export default function AdminPage() {
  return (
    <Suspense fallback={<LoadingState title="Checking access…" />}>
      <AdminPanel />
    </Suspense>
  )
}

async function AdminPanel() {
  await requireAdmin()
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">Admin</h1>
      <p>Only admins can see this page.</p>
    </main>
  )
}
