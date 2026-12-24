export const providerNames = { google: 'Google', github: 'GitHub' } as const

export type Provider = keyof typeof providerNames
