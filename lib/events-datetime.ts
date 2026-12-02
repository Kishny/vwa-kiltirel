// lib/events-datetime.ts
// =========================================================
// Convention de stockage des dates d'événement.
//
// Les dates du site sont des heures de pendule locales :
// « le 14 février à 19h » veut dire 19h à Tours, quel que soit
// le serveur qui lit la donnée. data/events.ts les écrivait
// sans fuseau ("2027-02-14T19:00:00").
//
// Pour préserver ce sens exactement, on stocke ces composantes
// dans les champs UTC de l'objet Date, et on les relit par les
// mêmes champs. L'aller-retour est alors exact, sans décalage
// ni surprise au passage à l'heure d'été.
//
// Conséquence à connaître : la valeur affichée par un outil
// externe en UTC correspond à l'heure locale, pas à l'instant
// absolu. C'est volontaire — l'association raisonne en heure
// de pendule, pas en instant universel.
// =========================================================

/** "2027-02-14T19:00:00" -> Date dont les champs UTC valent 19:00. */
export function parseWallClock(value: string | null | undefined): Date | null {
  if (!value) return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  // Une valeur déjà porteuse d'un fuseau est respectée telle quelle.
  const hasZone = /(?:Z|[+-]\d{2}:?\d{2})$/.test(trimmed);
  const normalized = hasZone ? trimmed : `${trimmed}Z`;

  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Date -> "2027-02-14T19:00:00", exactement comme dans data/events.ts. */
export function formatWallClock(value: Date | null | undefined): string | undefined {
  if (!value) return undefined;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`
  );
}

/** Valeur pour un champ <input type="datetime-local"> : minutes, sans secondes. */
export function toDateTimeLocalInput(value: Date | null | undefined): string {
  const iso = formatWallClock(value);
  return iso ? iso.slice(0, 16) : "";
}

const JOURS = [
  "Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi",
];

const MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

/**
 * Libellé français dérivé de la date : « Samedi 14 février 2027 ».
 * Lit les champs UTC, cohérent avec la convention ci-dessus.
 */
export function frenchDateLabel(value: Date | null | undefined): string | null {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return `${JOURS[date.getUTCDay()]} ${date.getUTCDate()} ${MOIS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** Plage horaire affichée : « 19h00 – 23h00 », ou « 19h00 » sans fin. */
export function frenchTimeLabel(
  start: Date | null | undefined,
  end?: Date | null
): string | null {
  if (!start) return null;

  const format = (value: Date) => {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return null;
    return `${String(d.getUTCHours()).padStart(2, "0")}h${String(d.getUTCMinutes()).padStart(2, "0")}`;
  };

  const from = format(start);
  if (!from) return null;

  const to = end ? format(end) : null;
  return to ? `${from} – ${to}` : from;
}
