'use client'

import { ErrorState } from '@/components/feedback/error-state'
import { Button } from '@/components/ui/button'
import fonts from '@/fonts'
import '@/styles/globals.css'

export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en" className={`${fonts.inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <title>Something went wrong</title>
        <main className="flex flex-1 flex-col justify-center">
          <ErrorState
            scope="page"
            description="Please try again in a moment."
            actions={
              <Button size="lg" onClick={() => retry()}>
                Try again
              </Button>
            }
          />
        </main>
      </body>
    </html>
  )
}
