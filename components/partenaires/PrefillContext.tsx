"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { SupportType } from "@/lib/partnerships/constants";

type PrefillValue = {
  supportType: SupportType | undefined;
  /** Sélectionne une forme de soutien et amène l'utilisateur au formulaire. */
  choose: (type: SupportType) => void;
};

const PrefillContext = createContext<PrefillValue | null>(null);

/**
 * Relie les cartes « formes de soutien » (section 4) au formulaire
 * (section 11), qui sont éloignés dans la page. Le contexte évite de
 * passer par l'URL, et donc de recharger la page pour un simple
 * pré-remplissage.
 */
export function PrefillProvider({ children }: { children: React.ReactNode }) {
  const [supportType, setSupportType] = useState<SupportType | undefined>();

  const choose = useCallback((type: SupportType) => {
    setSupportType(type);

    const target = document.getElementById("formulaire");
    if (!target) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  const value = useMemo(() => ({ supportType, choose }), [supportType, choose]);

  return (
    <PrefillContext.Provider value={value}>{children}</PrefillContext.Provider>
  );
}

export function usePrefill(): PrefillValue {
  const context = useContext(PrefillContext);

  if (!context) {
    throw new Error("usePrefill doit être utilisé dans un PrefillProvider.");
  }

  return context;
}
