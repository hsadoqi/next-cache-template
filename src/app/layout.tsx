import { FeedbackToaster } from '@/components/feedback/toast'
import { Skeleton } from '@/components/ui/skeleton'
import { AccountActions } from '@/features/account/components/account-actions'
import fonts from '@/fonts'
import { cn } from '@/lib/utils'
import '@/styles/globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'

export const metadata: Metadata = {
  title: {
    default: 'Next Cache Template',
    template: '%s | Next Cache Template',
  },
}

const Header = () => {
  return (
    <header
      className={cn(
        'border-border bg-background flex items-center justify-between border-b p-4',
      )}
    >
      <Link href="/" className="text-lg font-bold">
        Next Cache Template
      </Link>
      <Suspense fallback={<Skeleton className="h-7 w-32" />}>
        <AccountActions />
      </Suspense>
    </header>
  )
}

const Footer = () => {
  return (
    <footer className="border-border bg-background flex items-center justify-between border-t p-4">
      <p className="text-muted-foreground text-sm">
        © 2024 Next Cache Template
      </p>
    </footer>
  )
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  const { inter, geistMono, geistSans } = fonts

  return (
    <html
      lang="en"
      className={cn(inter.variable, geistMono.variable, geistSans.variable)}
    >
      <body>
        <Header />
        <div className="flex flex-1 flex-col">{children}</div>
        <Footer />
        <FeedbackToaster />
      </body>
    </html>
  )
}
