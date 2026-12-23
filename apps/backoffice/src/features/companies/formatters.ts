export function formatDate(value: string | null): string {
  if (!value) return 'Sans échéance';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export function subscriptionLabel(status: string): string {
  const labels: Record<string, string> = {
    ACTIVE: 'Actif',
    SUSPENDED: 'Suspendu',
    EXPIRED: 'Terminé',
    CANCELLED: 'Résilié',
  };
  return labels[status] ?? status;
}

export function roleLabel(role: string): string {
  const labels: Record<string, string> = {
    PATRON: 'Patron',
    COMPTABLE: 'Comptable',
    CONDUCTEUR: 'Conducteur',
    OUVRIER: 'Ouvrier',
    ADMIN: 'Administrateur',
  };
  return labels[role] ?? role;
}
