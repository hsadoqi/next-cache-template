import {
  AlertCircle,
  AlertTriangle,
  Check,
  Info,
  type LucideIcon,
} from 'lucide-react'

/**
 * Visual tone is the *presentation* axis of the feedback system.
 * It only describes how something looks, never what it means.
 */
export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'error'

/**
 * Default icon per tone. `neutral` intentionally has no icon — a neutral
 * message should lean on text, not decoration.
 */
export const toneIcon: Record<Tone, LucideIcon | null> = {
  neutral: null,
  info: Info,
  success: Check,
  warning: AlertTriangle,
  error: AlertCircle,
}

/**
 * Text/icon color per tone. Color is never the *sole* carrier of meaning in
 * this system — every colored surface is paired with an icon and/or text.
 *
 * Hue is reserved for the two tones that need the user's attention (warning,
 * error). Success and info read through their icon and words in the
 * foreground ink.
 */
export const toneForeground: Record<Tone, string> = {
  neutral: 'text-muted-foreground',
  info: 'text-muted-foreground',
  success: 'text-foreground',
  warning: 'text-warning',
  error: 'text-destructive',
}

/**
 * Restrained tinted surface per tone: a low-opacity fill plus a hairline
 * border. Deliberately quiet — no loud full-saturation backgrounds.
 */
export const toneSurface: Record<Tone, string> = {
  neutral: 'border-border bg-muted/40 text-foreground',
  info: 'border-border bg-muted/40 text-foreground',
  success: 'border-border bg-muted/40 text-foreground',
  warning: 'border-warning/25 bg-warning/5 text-foreground',
  error: 'border-destructive/25 bg-destructive/5 text-foreground',
}
