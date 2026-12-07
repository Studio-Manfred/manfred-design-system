/**
 * Up to two initials from a name: "Jens Wedin" → "JW".
 * Shared by Avatar's fallback and AppHeader's control names, so a name always
 * starts with exactly the initials on screen.
 */
export function deriveInitials(input: string): string {
  return input
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}
