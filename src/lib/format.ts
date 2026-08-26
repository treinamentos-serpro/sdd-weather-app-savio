const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

function parseLocalDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

function isValidDate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return false;
  }

  return !Number.isNaN(parseLocalDate(iso).getTime());
}

export function getDayLabel(iso: string, index: number): string {
  if (!isValidDate(iso)) return '—';
  if (index === 0) return 'Hoje';
  if (index === 1) return 'Amanhã';
  return WEEKDAYS[parseLocalDate(iso).getDay()];
}

export function getShortDate(iso: string): string {
  if (!isValidDate(iso)) return '—';
  const date = parseLocalDate(iso);
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}
