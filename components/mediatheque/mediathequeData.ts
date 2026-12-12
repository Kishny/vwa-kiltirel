// components/mediatheque/mediathequeData.ts
// =========================================================
// Données de présentation de la médiathèque.
//
// ATTENTION — rien ici n'est une archive de l'association.
//
// La médiathèque ne contient aujourd'hui aucun média : dans
// data/media.ts, `mediaByEvent` et `associationMedia` sont vides, et
// c'est normal — les premiers événements ont lieu en 2027.
//
// Les visuels référencés ci-dessous viennent du pack graphique, dont
// le README précise qu'il s'agit de « visuels illustratifs générés,
// non des archives authentiques ». Ils servent donc d'habillage, et
// la page le dit explicitement au visiteur.
//
// Par conséquent, et conformément au même README : aucun compteur de
// médias, aucune durée de vidéo, aucun bouton de lecture ou de
// téléchargement actif tant qu'un média réel n'est pas publié.
// =========================================================

import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Camera,
  Image as ImageIcon,
  Landmark,
  Mic,
  Video,
} from "lucide-react";

/** Mention affichée partout où un visuel du pack est utilisé. */
export const MENTION_ILLUSTRATIF = "Visuel illustratif";

export type UniversId =
  | "galeries"
  | "videos"
  | "affiches"
  | "patrimoine"
  | "memoires"
  | "ressources";

export type Univers = {
  id: UniversId;
  label: string;
  description: string;
  image: string;
  icon: LucideIcon;
  /** Vrai dès qu'un média réel existe dans cet univers. */
  disponible: boolean;
  /**
   * object-position de la vignette, quand le centrage par défaut
   * coupe mal. Les tuiles sont en 16/9 : une photo verticale y perd
   * le haut et le bas, et c'est souvent la tête qui part.
   */
  cadrage?: string;
};

export const UNIVERS: Univers[] = [
  {
    id: "galeries",
    label: "Galeries photos",
    description: "Rencontres, ateliers, spectacles et événements.",
    image: "/images/mediatheque/univers/galeries-photos.webp",
    icon: Camera,
    disponible: false,
  },
  {
    id: "videos",
    label: "Vidéos & reportages",
    description: "Interviews, performances et moments forts.",
    image: "/images/mediatheque/univers/videos-reportages.webp",
    icon: Video,
    disponible: false,
  },
  {
    id: "affiches",
    label: "Affiches officielles",
    description: "Visuels et supports de communication.",
    image: "/images/mediatheque/univers/affiches-officielles.webp",
    icon: ImageIcon,
    disponible: false,
  },
  {
    id: "patrimoine",
    label: "Patrimoine culturel",
    description: "Tenues, instruments, objets et traditions.",
    image: "/images/mediatheque/univers/patrimoine-culturel.webp",
    icon: Landmark,
    disponible: false,
  },
  {
    id: "memoires",
    label: "Mémoires & témoignages",
    description: "Récits de vie, archives orales et transmission.",
    image: "/images/mediatheque/univers/memoires-temoignages.webp",
    // Photo verticale (430 x 481) dans une tuile 16/9 : centrée, le
    // chapeau de l'aîné était coupé.
    cadrage: "50% 22%",
    icon: Mic,
    disponible: false,
  },
  {
    id: "ressources",
    label: "Ressources culturelles",
    description: "Guides, fiches pédagogiques et documents.",
    image: "/images/mediatheque/univers/ressources-culturelles.webp",
    icon: BookOpen,
    disponible: false,
  },
];

/**
 * Mosaïque d'habillage de la section « Galeries et collections ».
 *
 * Ces huit visuels ne documentent aucun événement : ils donnent une
 * idée de ce que contiendra la médiathèque. La section porte la
 * mention correspondante.
 */
/**
 * Mosaïque d'aperçu.
 *
 * Toutes les images sont en haute définition. Trois d'entre elles
 * étaient auparavant des découpes de planche de 108 à 114 pixels de
 * large, affichées en 340 : elles apparaissaient floues. Ne pas
 * réintroduire ici une image de moins de 700 pixels de large.
 */
export const MOSAIQUE = [
  { src: "/images/mediatheque/galerie/musiciens.webp", alt: "Trois musiciens jouant du tambour en plein air" },
  { src: "/images/mediatheque/galerie/jeune-percussionniste.webp", alt: "Jeune garçon jouant des percussions" },
  { src: "/images/mediatheque/galerie/collecte-temoignage.webp", alt: "Recueil du témoignage d'un aîné, carnet à la main" },
  { src: "/images/mediatheque/galerie/gastronomie.webp", alt: "Plat créole présenté dans un bol en bois" },
  { src: "/images/mediatheque/galerie/danse-creole.webp", alt: "Danseuse en robe madras" },
  { src: "/images/mediatheque/galerie/sculpture.webp", alt: "Sculpture en bois sur fond de tissu" },
  { src: "/images/mediatheque/galerie/archives-photos.webp", alt: "Photographies anciennes et carnets posés sur une table" },
  { src: "/images/mediatheque/galerie/rencontre-partage.webp", alt: "Plusieurs générations réunies autour d'une table" },
];

/** Photos du hero, assemblées en diagonale comme le demande le pack. */
export const HERO_IMAGES = [
  { src: "/images/mediatheque/hero/danse-madras.webp", alt: "Danseuse en robe madras lors d'un événement culturel" },
  { src: "/images/mediatheque/hero/percussions.webp", alt: "Mains jouant du tambour traditionnel" },
  { src: "/images/mediatheque/hero/transmission.webp", alt: "Une aînée et une enfant riant ensemble" },
];

export const PATRIMOINE_THEMES = [
  "Traditions et savoir-faire",
  "Mémoire des territoires",
  "Récits et témoignages",
  "Gastronomie et arts de vivre",
  "Tenues, tissus et artisanat",
  "Arts, musique et expressions",
];

/**
 * Photos des collections à venir, par slug d'événement.
 *
 * Les noms de fichiers du pack ne suivent pas les slugs de la base
 * (« kreyol-night » contre « kreol-night-1 ») : la correspondance est
 * donc explicite. Un slug absent retombe sur l'image de l'événement.
 */
export const COLLECTION_PHOTOS: Record<string, string> = {
  "racines-vibrations": "/images/mediatheque/collections/racines-vibrations.webp",
  "lang-tambour": "/images/mediatheque/collections/lang-tambour.webp",
  "saveurs-savoirs": "/images/mediatheque/collections/saveurs-savoirs.webp",
  "kreol-night-1": "/images/mediatheque/collections/kreyol-night.webp",
  "souvenirs-iles": "/images/mediatheque/collections/souvenirs-iles.webp",
  "memoires-vivantes": "/images/mediatheque/collections/memoires-vivantes.webp",
};
