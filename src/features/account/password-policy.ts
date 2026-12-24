export const PASSWORD_MIN = 15
export const PASSWORD_MAX = 128

export const passwordMessages = {
  PASSWORD_TOO_SHORT: `Use at least ${PASSWORD_MIN} characters. A short sentence works well.`,
  PASSWORD_TOO_LONG: `Use at most ${PASSWORD_MAX} characters.`,
  PASSWORD_COMMON:
    'This password is too common and easy to guess. Choose a different one.',
}

export type PasswordProblem = keyof typeof passwordMessages

/** Each rule on its own, so a form can show progress on every one. */
export function measurePassword(password: string) {
  // Spreading counts what people see as characters: an emoji's length is 2
  const characters = [...password]
  return {
    length: characters.length,
    longEnough: characters.length >= PASSWORD_MIN,
    shortEnough: characters.length <= PASSWORD_MAX,
    repeated:
      characters.length > 0 && characters.every((c) => c === characters[0]),
  }
}

/** The first rule broken, except the list of common passwords. */
export function findPasswordShapeProblem(
  password: string,
): PasswordProblem | null {
  const shape = measurePassword(password)
  if (!shape.longEnough) return 'PASSWORD_TOO_SHORT'
  if (!shape.shortEnough) return 'PASSWORD_TOO_LONG'
  return shape.repeated ? 'PASSWORD_COMMON' : null
}
