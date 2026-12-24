import { EmptyState } from '@/components/empty-state'

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-3xl flex-1 flex-col items-center justify-between bg-white px-16 py-32 sm:items-start dark:bg-black">
        <h2 className="text-3xl font-bold">Home</h2>
        <EmptyState
          title="Welcome to the Home Page"
          description="This is a simple empty state."
        />
      </main>
    </div>
  )
}
