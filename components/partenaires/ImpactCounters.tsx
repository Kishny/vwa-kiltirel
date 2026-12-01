"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

export type Indicator = {
  key: string;
  label: string;
  value: number | null;
  suffix: string;
  isVisible: boolean;
};

function Counter({ target, suffix }: { target: number; suffix: string }) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [display, setDisplay] = useState(reduceMotion ? target : 0);

  useEffect(() => {
    // Préférence « animations réduites » : on affiche la valeur finale
    // directement, sans comptage.
    if (reduceMotion || !inView) return;

    const duration = 1100;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // Easing out : le compteur ralentit en approchant de la valeur.
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));

      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, target, reduceMotion]);

  return (
    <p ref={ref} className="text-3xl font-extrabold text-vwa-dark sm:text-4xl">
      {display.toLocaleString("fr-FR")}
      {suffix && <span className="text-xl text-vwa-accent">{suffix}</span>}
    </p>
  );
}

/**
 * N'affiche que les indicateurs réellement renseignés.
 * Un compteur sans donnée fiable est masqué plutôt que de montrer un
 * zéro qui se lirait comme une statistique.
 */
export default function ImpactCounters({ indicators }: { indicators: Indicator[] }) {
  const usable = indicators.filter(
    (indicator) =>
      indicator.isVisible &&
      typeof indicator.value === "number" &&
      Number.isFinite(indicator.value)
  );

  if (usable.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {usable.map((indicator) => (
        <div
          key={indicator.key}
          className="rounded-2xl border border-vwa-dark/8 bg-white p-5 text-center shadow-sm"
        >
          <Counter target={indicator.value as number} suffix={indicator.suffix} />
          <p className="mt-1.5 text-xs font-medium uppercase tracking-wide text-vwa-dark/55">
            {indicator.label}
          </p>
        </div>
      ))}
    </div>
  );
}
