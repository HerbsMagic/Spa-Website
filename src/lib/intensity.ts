/** Treatment intensity used by the constellation and procedure pages: 0 gentle, 1 medium, 2 firm. */
export function intensityOf(experience: string[]): 0 | 1 | 2 {
  if (experience.includes('deep')) return 2
  if (experience.includes('restore')) return 1
  return 0
}
