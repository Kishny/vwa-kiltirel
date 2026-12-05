// components/actualites/actualitesData.ts
// =========================================================
// Présentation des rubriques du magazine.
//
// Les six rubriques décrivent la ligne éditoriale. Trois d'entre
// elles n'ont pas encore d'article : elles restent affichées, parce
// qu'elles annoncent ce que le magazine couvrira, mais elles ne sont
// pas cliquables — un filtre qui ne renvoie rien est une impasse.
//
// `POST_CATEGORIES` fait foi : si une rubrique y est ajoutée, elle
// doit l'être ici aussi, sinon elle n'aura ni visuel ni description.
// =========================================================

import type { LucideIcon } from "lucide-react";
import {
  Building2,
  Calendar,
  Camera,
  Handshake,
  Landmark,
  Users,
} from "lucide-react";
import type { PostCategory } from "@/data/posts";

export type Rubrique = {
  nom: PostCategory;
  description: string;
  image: string;
  icon: LucideIcon;
  couleur: string;
};

export const RUBRIQUES: Rubrique[] = [
  {
    nom: "Vie associative",
    description: "Projets, actions et développements de Vwa Kiltirèl.",
    image: "/images/actualites/dossiers/vie-associative.webp",
    icon: Building2,
    couleur: "#586F25",
  },
  {
    nom: "Culture & patrimoine",
    description: "Arts, traditions, histoire et savoir-faire.",
    image: "/images/actualites/dossiers/culture-patrimoine.webp",
    icon: Landmark,
    couleur: "#B64B08",
  },
  {
    nom: "Événements",
    description: "Annonces, préparatifs et retours sur nos rencontres.",
    image: "/images/actualites/dossiers/evenements.webp",
    icon: Calendar,
    couleur: "#176B67",
  },
  {
    nom: "Dans les coulisses",
    description: "L'envers du décor : organisation et vie des équipes.",
    image: "/images/actualites/dossiers/coulisses.webp",
    icon: Camera,
    couleur: "#DB9509",
  },
  {
    nom: "Portraits & rencontres",
    description: "Artistes, bénévoles, artisans et personnalités.",
    image: "/images/actualites/dossiers/portraits-rencontres.webp",
    icon: Users,
    couleur: "#586F25",
  },
  {
    nom: "Partenaires & initiatives",
    description: "Collaborations, soutiens et projets collectifs.",
    image: "/images/actualites/dossiers/partenaires-initiatives.webp",
    icon: Handshake,
    couleur: "#176B67",
  },
];

/** Bandeau de rubriques du haut de page. */
export const RUBRIQUE_RESUMES: { nom: PostCategory; resume: string }[] = [
  { nom: "Vie associative", resume: "L'actualité de l'association" },
  { nom: "Culture & patrimoine", resume: "Traditions, histoire, savoirs" },
  { nom: "Événements", resume: "Annonces et retours" },
  { nom: "Dans les coulisses", resume: "Préparatifs et organisation" },
  { nom: "Portraits & rencontres", resume: "Artistes, bénévoles, témoins" },
  { nom: "Partenaires & initiatives", resume: "Collaborations et projets" },
];

/** Date lisible, sans dépendance de fuseau. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const mois = [
    "janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre",
  ];
  if (!y || !m || !d) return iso;
  return `${d} ${mois[m - 1]} ${y}`;
}
