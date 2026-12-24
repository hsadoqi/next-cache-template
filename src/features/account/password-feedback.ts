import { measurePassword, PASSWORD_MAX, PASSWORD_MIN } from './password-policy'

/**
 * `pending`: not there yet, but nothing is wrong so far.
 * `failed`: typing more won't fix it.
 */
export type RequirementStatus = 'met' | 'pending' | 'checking' | 'failed'

/** `typing`: could still become the password, so say nothing yet. */
export type MatchStatus = 'empty' | 'typing' | 'match' | 'mismatch'

/** Only a password that passes the other rules is worth looking up. */
export function needsCommonCheck(password: string) {
  const { longEnough, shortEnough, repeated } = measurePassword(password)
  return longEnough && shortEnough && !repeated
}

/** `common`: whether it's on the list, or null while that isn't known. */
export function getRequirements(password: string, common: boolean | null) {
  const shape = measurePassword(password)

  let uncommon: RequirementStatus = 'pending'
  if (shape.repeated) uncommon = 'failed'
  else if (needsCommonCheck(password)) {
    uncommon = common === null ? 'checking' : common ? 'failed' : 'met'
  }

  const minimum: RequirementStatus = shape.longEnough ? 'met' : 'pending'
  const maximum: RequirementStatus = shape.shortEnough ? 'met' : 'failed'
  return [
    {
      label: shape.longEnough
        ? `At least ${PASSWORD_MIN} characters`
        : `At least ${PASSWORD_MIN} characters (${shape.length} of ${PASSWORD_MIN})`,
      status: minimum,
    },
    { label: `No more than ${PASSWORD_MAX} characters`, status: maximum },
    { label: 'Not a common or easily guessed password', status: uncommon },
  ]
}

export function getMatch(password: string, confirmation: string): MatchStatus {
  if (!confirmation) return 'empty'
  if (confirmation === password) return 'match'
  return password.startsWith(confirmation) ? 'typing' : 'mismatch'
}
