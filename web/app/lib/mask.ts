export const MASKED_PASSWORD = "********"

export function maskEmail(email: string) {
  const characters = Array.from(email)
  if (characters.length === 0) return "********"
  const [first, ...rest] = characters
  return `${first}${"*".repeat(Math.max(rest.length, 1))}`
}
