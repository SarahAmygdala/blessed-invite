const TZ = 'Indian/Antananarivo';

export function formatLongDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: TZ,
  });
}

export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: TZ });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: TZ });
}

export function formatDateTime(iso?: string): string {
  if (!iso) return '';
  return `${formatShortDate(iso)} ${formatTime(iso)}`;
}

export function eventTitle(hosts: string[]): string {
  return hosts.join(' & ');
}

export function initials(hosts: string[]): string {
  return hosts.map((h) => h.trim()[0]?.toUpperCase() ?? '').join(' & ');
}

export const EVENT_TYPE_LABELS: Record<string, string> = {
  mariage: 'Mariage',
  anniversaire: 'Anniversaire',
  bapteme: 'Baptême',
  reussite: 'Réussite',
  fiancailles: 'Fiançailles',
  autre: 'Événement',
};
