'use client'

import { withNext } from '@/lib/safe-path'
import type { Route } from 'next'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

type Props = { href: Route; className?: string; children: React.ReactNode }

/** A link between the sign-in pages that keeps the page the person wanted. */
export function AuthLink(props: Props) {
  // The page is prebuilt without its ?query, so the plain link comes first
  return (
    <Suspense fallback={<Link {...props} />}>
      <LinkWithNext {...props} />
    </Suspense>
  )
}

function LinkWithNext({ href, ...props }: Props) {
  const next = useSearchParams().get('next')
  return <Link href={withNext(href, next)} {...props} />
}
