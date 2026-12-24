'use client'

// Without this, an error in a protected page replaces the whole document with
// global-error.tsx. Same screen as (site) until the app needs its own.
export { default } from '../(site)/error'
