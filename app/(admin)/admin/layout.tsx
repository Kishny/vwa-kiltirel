"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AdminLogoutButton from "@/components/admin/AdminLogoutButton";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";

/**
 * Coquille de l'espace d'administration.
 *
 * Barre latérale sombre, zone de contenu crème : la maquette
 * de décembre. Les icônes sont les illustrations fournies dans
 * public/dashboard, pas des pictogrammes génériques.
 *
 * Seules les sections réellement existantes figurent dans le
 * menu : une entrée qui mène à une page vide use la confiance
 * plus vite qu'elle ne rassure.
 */

const ICONS = "/dashboard/Vwa_Kiltirel_12_icones";

const navItems = [
  {
    href: "/admin",
    label: "Vue d’ensemble",
    icon: `${ICONS}/01-vue-ensemble.png`,
    description: "Dashboard principal",
  },
  {
    href: "/admin/evenements",
    label: "Programmation",
    icon: `${ICONS}/10-calendrier.png`,
    description: "Événements publiés sur le site",
  },
  {
    href: "/admin/inscriptions",
    label: "Inscriptions",
    icon: `${ICONS}/03-inscriptions.png`,
    description: "Participants aux événements",
  },
  {
    href: "/admin/newsletter",
    label: "Newsletter",
    icon: `${ICONS}/04-newsletter.png`,
    description: "Abonnés & diffusion",
  },
  {
    href: "/admin/partenariats",
    label: "Partenaires & Mécènes",
    icon: `${ICONS}/05-partenaires-mecenes.png`,
    description: "Demandes, partenaires & contributions",
  },
  {
    href: "/admin/utilisateurs",
    label: "Comptes & accès",
    icon: `${ICONS}/06-administration.png`,
    description: "Membres du bureau et rôles",
  },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="space-y-1.5" aria-label="Navigation administration">
      {navItems.map((item) => {
        const active = isActivePath(pathname, item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`group flex items-center gap-3 rounded-2xl px-3.5 py-3 transition-colors duration-200 ${
              active
                ? "bg-vwa-terracotta text-white shadow-[0_10px_26px_rgba(196,75,52,0.35)]"
                : "text-[#E8DCCB]/75 hover:bg-white/8 hover:text-[#F5EEE4]"
            }`}
          >
            <Image
              src={item.icon}
              alt=""
              width={40}
              height={40}
              className={`h-9 w-9 shrink-0 rounded-xl transition ${
                active ? "" : "opacity-85 group-hover:opacity-100"
              }`}
            />
            <span className="text-[0.9rem] font-semibold leading-tight">
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarInner({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-[#3A2419]">
      {/* Identité */}
      <div className="px-6 pb-5 pt-7 text-center">
        <Image
          src="/images/Logo.png"
          alt="Vwa Kiltirèl"
          width={120}
          height={120}
          className="mx-auto h-16 w-16 object-contain"
          priority
        />
        <p className="mt-3 text-xl font-extrabold tracking-tight text-[#F5EEE4]">
          Vwa Kiltirèl
        </p>
        <p className="text-[11px] uppercase tracking-[0.2em] text-vwa-accent/80">
          Association culturelle
        </p>
      </div>

      <p className="px-6 pb-3 text-[10px] font-medium uppercase tracking-[0.22em] text-[#E8DCCB]/40">
        Espace administrateur
      </p>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <NavLinks pathname={pathname} onNavigate={onNavigate} />
      </div>

      {/* Session */}
      <div className="relative px-4 pb-6">
        {/* Frise chevron, reprise du motif de la charte */}
        <svg
          viewBox="0 0 120 12"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-5 w-full text-vwa-accent/18"
          aria-hidden
        >
          <path
            d="M0 11 L10 2 L20 11 L30 2 L40 11 L50 2 L60 11 L70 2 L80 11 L90 2 L100 11 L110 2 L120 11"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
        </svg>

        <div className="relative rounded-2xl bg-white/6 p-4 ring-1 ring-white/10">
          <div className="flex items-start gap-3">
            <Image
              src={`${ICONS}/06-administration.png`}
              alt=""
              width={40}
              height={40}
              className="h-9 w-9 shrink-0 rounded-xl"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#F5EEE4]">Session active</p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#E8DCCB]/60">
                Tu peux naviguer entre les espaces sans te reconnecter.
              </p>
            </div>
          </div>

          <div className="mt-4">
            <AdminLogoutButton />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const current =
    navItems.find((item) => isActivePath(pathname, item.href)) ?? navItems[0];

  return (
    <div className="min-h-screen bg-vwa-background lg:flex">
      {/* ---------- Barre latérale, écrans larges ----------
          Le fond est porté par l'aside lui-même : la colonne reste
          sombre sur toute la hauteur de la page, même quand le
          contenu dépasse la fenêtre. */}
      <aside className="hidden w-[272px] shrink-0 bg-[#3A2419] lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarInner pathname={pathname} />
        </div>
      </aside>

      {/* ---------- En-tête mobile ---------- */}
      <header className="flex items-center justify-between gap-3 bg-[#3A2419] px-4 py-3 lg:hidden">
        <div className="flex items-center gap-3">
          <Image
            src="/images/Logo.png"
            alt="Vwa Kiltirèl"
            width={80}
            height={80}
            className="h-9 w-9 object-contain"
          />
          <div>
            <p className="text-sm font-extrabold text-[#F5EEE4]">Vwa Kiltirèl</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-vwa-accent/80">
              {current.label}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Ouvrir le menu"
          className="rounded-xl p-2 text-[#F5EEE4]/80 transition hover:bg-white/10"
        >
          <Bars3Icon className="h-6 w-6" />
        </button>
      </header>

      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu administration"
        >
          <div
            className="absolute inset-0 bg-vwa-dark/60"
            onClick={() => setMenuOpen(false)}
          />
          <div className="relative w-[272px] max-w-[85vw]">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Fermer le menu"
              className="absolute right-3 top-3 z-10 rounded-xl p-2 text-[#F5EEE4]/70 transition hover:bg-white/10"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
            <SidebarInner
              pathname={pathname}
              onNavigate={() => setMenuOpen(false)}
            />
          </div>
        </div>
      )}

      {/* ---------- Contenu ---------- */}
      <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        {children}
      </main>
    </div>
  );
}
