const fmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });

/** « 06:07 » en heure de l'appareil. */
export const formatTime = (d: Date) => fmt.format(d);
