"use client";

// components/events/EventAlertForm.tsx
// =========================================================
// Formulaire d'alerte à l'ouverture des inscriptions.
//
// Volontairement court : prénom et e-mail. Demander davantage
// laisserait croire à une réservation, alors qu'il n'y a encore ni
// date ni tarif.
//
// Aucun faux succès : si l'enregistrement échoue, le message
// d'erreur du serveur est affiché tel quel. Une personne qui croit
// être sur la liste attendrait un message qui ne viendrait jamais.
// =========================================================

import { useState } from "react";
import { Bell, Check, Loader2 } from "lucide-react";

type Etat = "repos" | "envoi" | "ok";

export default function EventAlertForm({
  eventSlug,
  accent,
}: {
  eventSlug: string;
  accent: string;
}) {
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [accord, setAccord] = useState(false);
  const [piege, setPiege] = useState("");
  const [etat, setEtat] = useState<Etat>("repos");
  const [erreur, setErreur] = useState("");

  const envoyer = async (evenement: React.FormEvent) => {
    evenement.preventDefault();
    setEtat("envoi");
    setErreur("");

    try {
      const reponse = await fetch("/api/evenements/alertes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlug,
          firstName: prenom,
          email,
          consent: accord,
          website: piege,
        }),
      });

      const donnees = await reponse.json();

      if (!reponse.ok || !donnees?.success) {
        throw new Error(
          donnees?.error || "Votre demande n'a pas pu être enregistrée.",
        );
      }

      setEtat("ok");
    } catch (e) {
      setErreur(
        e instanceof Error ? e.message : "Votre demande n'a pas pu être enregistrée.",
      );
      setEtat("repos");
    }
  };

  if (etat === "ok") {
    return (
      <div className="rounded-xl border border-[#586F25]/30 bg-[#F2F5E6] p-4">
        <p className="flex items-start gap-2.5 text-[13px] leading-relaxed text-[#3E5014]">
          <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            C&apos;est noté. Nous vous écrirons à <strong>{email}</strong> dès
            que les inscriptions ouvriront.
          </span>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={envoyer} className="space-y-3">
      {/* Champ piège, invisible pour une personne. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={piege}
        onChange={(e) => setPiege(e.target.value)}
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[11.5px] font-medium text-vwa-dark/65">
            Prénom
          </span>
          <input
            required
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            maxLength={80}
            autoComplete="given-name"
            className="w-full rounded-lg border border-[#DFCFB9] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#B64B08]"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-[11.5px] font-medium text-vwa-dark/65">
            Adresse e-mail
          </span>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={180}
            autoComplete="email"
            className="w-full rounded-lg border border-[#DFCFB9] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#B64B08]"
          />
        </label>
      </div>

      <label className="flex items-start gap-2.5 text-[12px] leading-relaxed text-vwa-dark/70">
        <input
          type="checkbox"
          required
          checked={accord}
          onChange={(e) => setAccord(e.target.checked)}
          className="mt-0.5 h-4 w-4"
        />
        <span>
          J&apos;accepte d&apos;être prévenu par e-mail de l&apos;ouverture des
          inscriptions de cet événement. Votre adresse ne sert qu&apos;à cela.
        </span>
      </label>

      {erreur && (
        <p className="rounded-lg bg-[#FBE9E4] px-3 py-2 text-[12.5px] text-[#9B3115]">
          {erreur}
        </p>
      )}

      <button
        type="submit"
        disabled={etat === "envoi"}
        style={{ backgroundColor: accent }}
        className="flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-60"
      >
        {etat === "envoi" ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Bell className="h-4 w-4" aria-hidden="true" />
        )}
        {etat === "envoi" ? "Enregistrement…" : "Me prévenir à l'ouverture"}
      </button>
    </form>
  );
}
