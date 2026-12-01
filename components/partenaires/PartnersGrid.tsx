"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ExternalLink, Handshake, X } from "lucide-react";
import {
  PARTNER_CATEGORY_LABELS,
  PARTNER_CATEGORY_SHORT,
  SUPPORT_TYPE_LABELS,
  type PartnerCategory,
  type SupportType,
} from "@/lib/partnerships/constants";

export type PublicPartner = {
  _id: string;
  name: string;
  slug: string;
  category: PartnerCategory;
  shortDescription: string;
  description: string;
  websiteUrl: string;
  logoUrl: string;
  logoAlt: string;
  imageUrl: string;
  supportTypes: SupportType[];
  supportSummary: string;
  startedAt: string | null;
};

function formatStartDate(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(date);
}

/** État vide valorisant : l'absence de partenaire devient une invitation. */
function EmptyState() {
  return (
    <div className="rounded-[2rem] border border-dashed border-vwa-accent/30 bg-white/70 px-6 py-14 text-center">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-vwa-accent/10">
        <Handshake className="h-8 w-8 text-vwa-accent" aria-hidden="true" />
      </div>
      <h3 className="text-xl font-bold text-vwa-dark sm:text-2xl">
        Les grandes aventures commencent par une rencontre.
      </h3>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-vwa-dark/70">
        Vous souhaitez devenir l&apos;un des premiers partenaires de notre
        aventure culturelle ? Construisons ensemble un partenariat qui a du sens.
      </p>
      <Link
        href="#formulaire"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-vwa-primary to-vwa-dark px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:shadow-xl"
      >
        Construisons un partenariat
      </Link>
    </div>
  );
}

export default function PartnersGrid({ partners }: { partners: PublicPartner[] }) {
  const reduceMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<PartnerCategory | "tous">(
    "tous"
  );
  const [selected, setSelected] = useState<PublicPartner | null>(null);

  // Seules les catégories réellement représentées deviennent des filtres :
  // un filtre qui ne renvoie jamais rien n'a pas sa place.
  const categories = useMemo(() => {
    const present = new Set(partners.map((partner) => partner.category));
    return Array.from(present);
  }, [partners]);

  const filtered = useMemo(() => {
    if (activeCategory === "tous") return partners;
    return partners.filter((partner) => partner.category === activeCategory);
  }, [partners, activeCategory]);

  if (partners.length === 0) return <EmptyState />;

  return (
    <>
      {categories.length > 1 && (
        <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
          {(["tous", ...categories] as const).map((category) => {
            const isActive = activeCategory === category;
            const label =
              category === "tous"
                ? "Tous"
                : PARTNER_CATEGORY_SHORT[category as PartnerCategory];

            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category as PartnerCategory | "tous")}
                aria-pressed={isActive}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-vwa-dark text-white"
                    : "bg-vwa-dark/5 text-vwa-dark/65 hover:bg-vwa-dark/10 hover:text-vwa-dark"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((partner) => (
          <motion.button
            key={partner._id}
            type="button"
            layout={!reduceMotion}
            onClick={() => setSelected(partner)}
            className="group flex flex-col overflow-hidden rounded-2xl border border-vwa-dark/8 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-vwa-primary"
          >
            {/* Fond harmonisé, logo en object-contain : les proportions
                d'origine sont préservées quelle que soit la forme du logo. */}
            <div className="flex h-32 items-center justify-center bg-vwa-background/70 px-6">
              {partner.logoUrl ? (
                <Image
                  src={partner.logoUrl}
                  alt={partner.logoAlt || partner.name}
                  width={200}
                  height={80}
                  className="max-h-20 w-auto object-contain"
                />
              ) : (
                <span className="text-center text-base font-bold text-vwa-dark/40">
                  {partner.name}
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col gap-2 p-5">
              <span className="w-fit rounded-full bg-vwa-primary/8 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-vwa-primary">
                {PARTNER_CATEGORY_SHORT[partner.category]}
              </span>
              <h3 className="text-base font-bold text-vwa-dark group-hover:text-vwa-primary">
                {partner.name}
              </h3>
              {partner.shortDescription && (
                <p className="line-clamp-3 text-sm leading-relaxed text-vwa-dark/65">
                  {partner.shortDescription}
                </p>
              )}
            </div>
          </motion.button>
        ))}
      </div>

      {/* Fiche détaillée */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-vwa-dark/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`Fiche du partenaire ${selected.name}`}
          >
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 24 }}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-[2rem] bg-white p-6 shadow-2xl sm:rounded-[2rem] sm:p-8"
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  {selected.logoUrl && (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-vwa-background/70 p-2">
                      <Image
                        src={selected.logoUrl}
                        alt={selected.logoAlt || selected.name}
                        width={64}
                        height={64}
                        className="max-h-12 w-auto object-contain"
                      />
                    </div>
                  )}
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-vwa-accent">
                      {PARTNER_CATEGORY_LABELS[selected.category]}
                    </p>
                    <h3 className="text-xl font-bold text-vwa-dark sm:text-2xl">
                      {selected.name}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Fermer la fiche"
                  className="rounded-full p-2 text-vwa-dark/45 transition hover:bg-vwa-dark/5 hover:text-vwa-dark"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {selected.imageUrl && (
                <div className="relative mb-5 h-48 overflow-hidden rounded-xl">
                  <Image
                    src={selected.imageUrl}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(min-width: 640px) 640px, 100vw"
                  />
                </div>
              )}

              {(selected.description || selected.shortDescription) && (
                <p className="whitespace-pre-line text-sm leading-relaxed text-vwa-dark/75">
                  {selected.description || selected.shortDescription}
                </p>
              )}

              {selected.supportSummary && (
                <div className="mt-5 rounded-xl bg-vwa-background/70 p-4">
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-vwa-dark/50">
                    Nature du soutien
                  </p>
                  <p className="text-sm leading-relaxed text-vwa-dark/80">
                    {selected.supportSummary}
                  </p>
                </div>
              )}

              {selected.supportTypes.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {selected.supportTypes.map((type) => (
                    <span
                      key={type}
                      className="rounded-full bg-vwa-dark/5 px-3 py-1 text-xs text-vwa-dark/70"
                    >
                      {SUPPORT_TYPE_LABELS[type]}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-vwa-dark/8 pt-5">
                {formatStartDate(selected.startedAt) && (
                  <p className="text-xs text-vwa-dark/55">
                    Partenaire depuis {formatStartDate(selected.startedAt)}
                  </p>
                )}
                {selected.websiteUrl && (
                  <a
                    href={selected.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-vwa-primary hover:text-vwa-dark"
                  >
                    Visiter le site
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
