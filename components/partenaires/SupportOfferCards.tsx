"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Banknote,
  Brain,
  Package,
  Megaphone,
  Landmark,
  Palette,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import type { SupportOffer } from "@/lib/partnerships/content";
import type { SupportType } from "@/lib/partnerships/constants";

const ICONS: Record<SupportType, React.ComponentType<{ className?: string }>> = {
  mecenat_financier: Banknote,
  mecenat_competences: Brain,
  mecenat_nature: Package,
  sponsoring: Megaphone,
  institutionnel: Landmark,
  culturel: Palette,
};

export default function SupportOfferCards({
  offers,
  onSelect,
}: {
  offers: SupportOffer[];
  onSelect: (type: SupportType) => void;
}) {
  const reduceMotion = useReducedMotion();
  const [expanded, setExpanded] = useState<SupportType | null>(null);

  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {offers.map((offer) => {
        const Icon = ICONS[offer.type];
        const isOpen = expanded === offer.type;
        const panelId = `offer-${offer.type}`;

        return (
          <div
            key={offer.type}
            className="flex flex-col rounded-[1.5rem] border border-vwa-dark/8 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-vwa-primary/10 text-vwa-primary">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </div>

            <h3 className="text-lg font-bold text-vwa-dark">{offer.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-vwa-dark/70">
              {offer.description}
            </p>

            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setExpanded(isOpen ? null : offer.type)}
              className="mt-4 flex items-center gap-1.5 text-sm font-medium text-vwa-primary transition hover:text-vwa-dark"
            >
              En savoir plus
              <ChevronDown
                aria-hidden="true"
                className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <ul className="mt-3 space-y-1.5 border-t border-vwa-dark/8 pt-3">
                    {offer.examples.map((example) => (
                      <li
                        key={example}
                        className="flex gap-2 text-sm text-vwa-dark/70"
                      >
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-vwa-accent" />
                        {example}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={() => onSelect(offer.type)}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-full border border-vwa-dark/15 bg-white px-4 py-2.5 text-sm font-medium text-vwa-dark/80 transition hover:border-vwa-primary/40 hover:bg-vwa-primary/5 hover:text-vwa-primary"
            >
              Proposer ce soutien
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
