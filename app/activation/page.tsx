// app/activation/page.tsx
// =========================================================
// Page publique : définition du mot de passe depuis un lien
// d'invitation. Hors de /admin, puisque la personne n'a pas
// encore de session — le proxy y exigerait un cookie.
// =========================================================

import { Suspense } from "react";
import type { Metadata } from "next";
import ActivationForm from "@/components/admin/ActivationForm";

export const metadata: Metadata = {
  title: "Activation de votre accès | Vwa Kiltirèl",
  robots: { index: false, follow: false },
};

export default function ActivationPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#2A1810] px-4 py-12">
      <div className="w-full max-w-md rounded-[1.75rem] bg-white/[0.04] p-7 ring-1 ring-white/10 backdrop-blur-sm sm:p-8">
        <p className="inline-flex items-center gap-2 rounded-full bg-white/8 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-vwa-accent/90">
          Vwa Kiltirèl
        </p>

        <h1 className="mt-4 text-2xl font-extrabold text-[#F5EEE4] sm:text-3xl">
          Choisissez votre mot de passe
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#E8DCCB]/65">
          Il vous servira à accéder à l&apos;espace d&apos;administration. Personne
          d&apos;autre ne le connaîtra, pas même la personne qui vous a invité·e.
        </p>

        <Suspense
          fallback={
            <p className="mt-6 text-sm text-[#E8DCCB]/50">Chargement…</p>
          }
        >
          <ActivationForm />
        </Suspense>
      </div>
    </main>
  );
}
