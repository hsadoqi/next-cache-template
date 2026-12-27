export const NAME_MAX = 100

export const nameMessages = {
  NAME_TOO_LONG: `Use at most ${NAME_MAX} characters.`,
}

/** Counts what people see as characters, as the password rules do. */
export function findNameProblem(
  name: string,
): keyof typeof nameMessages | null {
  return [...name].length > NAME_MAX ? 'NAME_TOO_LONG' : null
}
