import { FeedbackToaster } from '@/components/feedback/toast'
import fonts from '@/fonts'
import { cn } from '@/lib/utils'
import '@/styles/globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Next Cache Template',
}

const fontVariables = {
  geistSans: fonts.geistSans.variable,
  geistMono: fonts.geistMono.variable,
  inter: fonts.inter.variable,
  lora: fonts.lora.variable,
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={cn(
        'h-full',
        'antialiased',
        Object.values(fontVariables).join(' '),
        'font-sans',
      )}
    >
      <body className="flex min-h-full flex-col">
        {children}
        <FeedbackToaster />
      </body>
    </html>
  )
}
