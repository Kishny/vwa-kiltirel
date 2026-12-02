// lib/admin-nav.ts
// =========================================================
// Entrées du menu d'administration et permission requise pour
// chacune.
//
// Ce module n'est ni client ni serveur : les deux l'importent.
// Un fichier marqué "use client" n'exporte vers le serveur que
// des références de composants, jamais des données — y placer
// ce tableau le rendait illisible côté serveur.
// =========================================================

import type { Permission } from "@/lib/permissions";

export const ADMIN_ICONS = "/dashboard/Vwa_Kiltirel_12_icones";

export type NavItem = {
  href: string;
  label: string;
  icon: string;
  description: string;
  /** null : visible par toute session authentifiée. */
  permission: Permission | null;
};

/**
 * Seules les sections réellement existantes figurent ici : une
 * entrée qui mène à une page vide use la confiance plus vite
 * qu'elle ne rassure.
 */
export const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    href: "/admin",
    label: "Vue d’ensemble",
    icon: `${ADMIN_ICONS}/01-vue-ensemble.png`,
    description: "Dashboard principal",
    permission: null,
  },
  {
    href: "/admin/evenements",
    label: "Programmation",
    icon: `${ADMIN_ICONS}/10-calendrier.png`,
    description: "Événements publiés sur le site",
    permission: "events:read",
  },
  {
    href: "/admin/inscriptions",
    label: "Inscriptions",
    icon: `${ADMIN_ICONS}/03-inscriptions.png`,
    description: "Participants aux événements",
    permission: "inscriptions:read",
  },
  {
    href: "/admin/newsletter",
    label: "Newsletter",
    icon: `${ADMIN_ICONS}/04-newsletter.png`,
    description: "Abonnés & diffusion",
    permission: "newsletter:read",
  },
  {
    href: "/admin/partenariats",
    label: "Partenaires & Mécènes",
    icon: `${ADMIN_ICONS}/05-partenaires-mecenes.png`,
    description: "Demandes, partenaires & contributions",
    permission: "requests:read",
  },
  {
    href: "/admin/utilisateurs",
    label: "Comptes & accès",
    icon: `${ADMIN_ICONS}/06-administration.png`,
    description: "Membres du bureau et rôles",
    permission: "users:read",
  },
];
