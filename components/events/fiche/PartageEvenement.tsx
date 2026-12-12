"use client";

// components/events/fiche/PartageEvenement.tsx
// =========================================================
// Boutons de partage d'une fiche.
//
// Facebook, WhatsApp, LinkedIn et la copie du lien. Pas
// d'Instagram, contrairement à la maquette : Instagram n'expose
// aucune adresse de partage depuis un navigateur, le bouton aurait
// été décoratif.
//
// L'adresse partagée est lue sur la page au moment du clic plutôt
// que construite ici : c'est toujours celle que le visiteur voit.
// =========================================================

import { useCallback, useState } from "react";
import { Check, Link2 } from "lucide-react";

type Reseau = {
  nom: string;
  couleur: string;
  /** Gabarit d'URL ; {u} = lien encodé, {t} = titre encodé. */
  gabarit: string;
  chemin: string;
};

const RESEAUX: Reseau[] = [
  {
    nom: "Facebook",
    couleur: "#1877F2",
    gabarit: "https://www.facebook.com/sharer/sharer.php?u={u}",
    chemin:
      "M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.5-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.45 2.9h-2.33V22c4.78-.79 8.44-4.93 8.44-9.94Z",
  },
  {
    nom: "WhatsApp",
    couleur: "#25D366",
    gabarit: "https://api.whatsapp.com/send?text={t}%20{u}",
    chemin:
      "M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.47 1.33 4.98L2 22l5.2-1.36a9.93 9.93 0 0 0 4.84 1.24h.01c5.5 0 9.96-4.46 9.96-9.96 0-2.66-1.04-5.16-2.92-7.04A9.9 9.9 0 0 0 12.04 2Zm0 1.84c2.17 0 4.2.85 5.74 2.38a8.07 8.07 0 0 1 2.38 5.74c0 4.48-3.64 8.12-8.12 8.12a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.08.81.82-3.01-.19-.31a8.08 8.08 0 0 1-1.24-4.3c0-4.48 3.64-8.12 8.12-8.12Zm-2.6 4.1c-.17 0-.45.07-.69.32-.24.25-.9.88-.9 2.15 0 1.27.92 2.49 1.05 2.66.13.17 1.79 2.85 4.44 3.89 2.2.86 2.65.69 3.13.65.48-.05 1.55-.63 1.77-1.25.22-.61.22-1.14.15-1.25-.06-.11-.24-.18-.5-.31-.26-.13-1.55-.77-1.79-.85-.24-.09-.41-.13-.59.13-.17.25-.67.85-.82 1.02-.15.18-.3.2-.56.07-.26-.13-1.1-.41-2.1-1.3-.78-.69-1.3-1.55-1.45-1.81-.15-.26-.02-.4.11-.53.12-.12.26-.3.39-.46.13-.15.17-.26.26-.44.09-.17.04-.33-.02-.46-.07-.13-.58-1.41-.8-1.93-.21-.5-.42-.44-.58-.44l-.5-.01Z",
  },
  {
    nom: "LinkedIn",
    couleur: "#0A66C2",
    gabarit: "https://www.linkedin.com/sharing/share-offsite/?url={u}",
    chemin:
      "M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14Zm1.78 13.02H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z",
  },
];

export default function PartageEvenement({
  titre,
  accent,
}: {
  titre: string;
  accent: string;
}) {
  const [copie, setCopie] = useState(false);

  const ouvrir = useCallback(
    (gabarit: string) => {
      const lien = window.location.href;
      const url = gabarit
        .replace("{u}", encodeURIComponent(lien))
        .replace("{t}", encodeURIComponent(titre));
      window.open(url, "_blank", "noopener,noreferrer,width=640,height=560");
    },
    [titre],
  );

  const copier = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopie(true);
      window.setTimeout(() => setCopie(false), 2500);
    } catch {
      // Le presse-papiers peut être refusé : on ne prétend pas
      // avoir copié quelque chose qui ne l'a pas été.
      setCopie(false);
    }
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {RESEAUX.map(({ nom, couleur, gabarit, chemin }) => (
        <button
          key={nom}
          type="button"
          onClick={() => ouvrir(gabarit)}
          aria-label={`Partager sur ${nom}`}
          title={`Partager sur ${nom}`}
          className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:brightness-110"
          style={{ backgroundColor: couleur }}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <path fill="currentColor" d={chemin} />
          </svg>
        </button>
      ))}

      <button
        type="button"
        onClick={copier}
        aria-label="Copier le lien de la page"
        title="Copier le lien"
        className="flex h-10 w-10 items-center justify-center rounded-full border transition hover:brightness-105"
        style={{ borderColor: accent, color: accent }}
      >
        {copie ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Link2 className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {copie && (
        <span className="text-[12px] font-medium text-[#3E5014]">
          Lien copié
        </span>
      )}
    </div>
  );
}
