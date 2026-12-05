// components/events/constants/eventPresentation.ts
// =========================================================
// Habillage des événements : photo de vignette et couleur de
// catégorie.
//
// Deux visuels coexistent volontairement pour un même événement :
//   - l'affiche (champ `image` en base), au format portrait, avec
//     titre et mentions — elle reste la bannière de la fiche ;
//   - la photo de vignette ci-dessous, au format paysage, pensée
//     pour la grille de la programmation.
//
// Une affiche portrait recadrée dans une vignette paysage perd son
// texte et devient illisible, d'où cette table. Un slug absent
// retombe sur `image` : la grille ne casse pas si un événement est
// créé depuis l'administration sans photo dédiée.
//
// Les noms de fichiers du pack ne suivent pas tous les slugs de la
// base (« kreyol » contre « kreol ») : la correspondance est donc
// explicite plutôt que déduite.
// =========================================================

export const EVENT_CARD_PHOTOS: Record<string, string> = {
  "racines-vibrations": "/images/evenements/images/racines-vibrations.webp",
  "lang-tambour": "/images/evenements/images/lang-tambour.webp",
  "saveurs-savoirs": "/images/evenements/images/saveurs-savoirs.webp",
  "kreol-night-1": "/images/evenements/images/kreyol-night-1.webp",
  "kreol-night-2": "/images/evenements/images/kreyol-night-2.webp",
  "souvenirs-iles": "/images/evenements/images/souvenirs-iles.webp",
  "memoires-vivantes": "/images/evenements/images/memoires-vivantes.webp",
  "souvenirs-vibrations": "/images/evenements/images/souvenirs-vibrations.webp",
};

/**
 * Couleur du badge par catégorie.
 *
 * Les sept valeurs correspondent aux catégories réellement présentes
 * en base. `DEFAULT_CATEGORY_COLOR` couvre toute catégorie créée plus
 * tard depuis l'administration.
 */
export const CATEGORY_COLORS: Record<string, string> = {
  "Soirée culturelle": "#C44B34",
  "Soirée dansante": "#2F7188",
  Atelier: "#4B7A3D",
  "Atelier mémoire": "#4B7A3D",
  "Journée culturelle": "#C78C3B",
  Exposition: "#9C6B24",
  "Vie associative": "#1D5B6B",
};

export const DEFAULT_CATEGORY_COLOR = "#7E3214";

export function categoryColor(category?: string): string {
  if (!category) return DEFAULT_CATEGORY_COLOR;
  return CATEGORY_COLORS[category] ?? DEFAULT_CATEGORY_COLOR;
}

/** Mois en français, index 0 = janvier, pour le filtre et le tri. */
export const MONTH_NAMES = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
] as const;

/**
 * Mois d'un événement, lu sur `startDate` et non sur le libellé.
 *
 * Le libellé est rédigé à la main et peut couvrir deux mois
 * (« Prévu en mars / avril 2027 ») : il est fait pour être lu, pas
 * pour être analysé. `startDate` est une date ISO, donc fiable.
 * Renvoie null si la date est absente ou invalide — l'événement
 * reste alors visible, mais hors du filtre par mois.
 */
export function eventMonthIndex(startDate?: string): number | null {
  if (!startDate) return null;
  const parsed = new Date(startDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.getMonth();
}
