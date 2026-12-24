'use client'

import '@/styles/globals.css'
import { Suspense } from 'react'

export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold">Something went wrong!</h2>
        <p className="text-gray-600">Please try again in a moment.</p>
        <Suspense fallback={<p className="text-gray-600">Loading...</p>}>
          <button
            onClick={() => retry()}
            className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
          >
            Try again
          </button>
        </Suspense>
      </body>
    </html>
  )
}
