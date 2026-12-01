"use client";

import SupportOfferCards from "@/components/partenaires/SupportOfferCards";
import { usePrefill } from "@/components/partenaires/PrefillContext";
import { SUPPORT_OFFERS } from "@/lib/partnerships/content";

export default function SupportOffersSection() {
  const { choose } = usePrefill();

  return <SupportOfferCards offers={SUPPORT_OFFERS} onSelect={choose} />;
}
