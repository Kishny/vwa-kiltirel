"use client";

import PartnershipForm from "@/components/partenaires/PartnershipForm";
import { usePrefill } from "@/components/partenaires/PrefillContext";

export default function PartnershipFormSection() {
  const { supportType } = usePrefill();

  // La clé force un remontage quand l'utilisateur choisit une forme de
  // soutien depuis les cartes : le formulaire repart proprement avec la
  // case déjà cochée, sans état résiduel.
  return <PartnershipForm key={supportType ?? "vierge"} initialSupportType={supportType} />;
}
