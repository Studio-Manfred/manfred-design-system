import { deriveInitials } from '@/components/Avatar/initials';

/**
 * Accessible name for a control that wraps an avatar.
 *
 * Without a photo the avatar shows initials, and speech-input users say what
 * they see ("click JW"). WCAG 2.5.3 (axe `label-content-name-mismatch`)
 * needs that visible text in the name, so it leads: "JW, Edit your profile".
 * With a photo there is no visible text and the label stays as given.
 */
export function avatarControlName(label: string, initialsSource: string, avatarUrl?: string): string {
  if (avatarUrl) return label;
  const initials = deriveInitials(initialsSource);
  if (!initials || label.toUpperCase().startsWith(initials)) return label;
  return `${initials}, ${label}`;
}
