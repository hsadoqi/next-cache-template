import { Geist, Geist_Mono, Inter, Lora } from 'next/font/google'

// Only the default font (Inter) is preloaded. The others download when first used.
const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  preload: false,
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  preload: false,
})

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
})

const lora = Lora({
  variable: '--font-lora',
  subsets: ['latin'],
  preload: false,
})

const fonts = {
  geistSans,
  geistMono,
  inter,
  lora,
}

export default fonts
