import { LoadingState } from '@/components/feedback/loading-state'
import { requireUser } from '@/server/auth/sessions'
import { Suspense } from 'react'

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <Suspense fallback={<LoadingState title="Loading your dashboard…" />}>
        <Greeting />
      </Suspense>
    </main>
  )
}

async function Greeting() {
  const user = await requireUser()
  return <p>Welcome back, {user.name}</p>
}
