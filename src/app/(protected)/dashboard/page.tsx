import { LoadingState } from '@/components/feedback/loading-state'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { requireUser } from '@/server/auth/sessions'
import type { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = { title: 'Dashboard' }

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
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Welcome back, {user.name}</h2>
        </CardTitle>
        <CardDescription>You’re signed in.</CardDescription>
      </CardHeader>
    </Card>
  )
}
