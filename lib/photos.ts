/**
 * Vraies photos du client : on écarte les images d'exemple des démos (/demo/…)
 * et les entrées vides. Sans vraie photo, la section « Nos moments » n'est pas affichée.
 */
export function realPhotos(list?: string[]): string[] {
  return (list ?? []).filter((p) => p && p.trim() && !p.startsWith('/demo/'));
}
