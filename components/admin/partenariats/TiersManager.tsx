"use client";

// components/admin/partenariats/TiersManager.tsx
// =========================================================
// Édition des niveaux de partenariat.
//
// Un niveau n'est publié que lorsqu'il est coché « visible » ET qu'il
// décrit au moins une contrepartie : la page publique n'affiche donc
// jamais un niveau vide, et rien ne part en ligne sans décision.
// =========================================================

import { useState } from "react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckCircleIcon,
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

export type Tier = {
  key: string;
  name: string;
  audience: string;
  benefits: string[];
  isVisible: boolean;
};

export default function TiersManager({ initial }: { initial: Tier[] }) {
  const [tiers, setTiers] = useState<Tier[]>(initial);
  const [etat, setEtat] = useState<"repos" | "envoi" | "ok">("repos");
  const [erreur, setErreur] = useState("");

  const maj = (i: number, patch: Partial<Tier>) => {
    setTiers((prev) => prev.map((t, k) => (k === i ? { ...t, ...patch } : t)));
    setEtat("repos");
  };

  const deplacer = (i: number, delta: number) => {
    setTiers((prev) => {
      const suivant = [...prev];
      const cible = i + delta;
      if (cible < 0 || cible >= suivant.length) return prev;
      [suivant[i], suivant[cible]] = [suivant[cible], suivant[i]];
      return suivant;
    });
    setEtat("repos");
  };

  const enregistrer = async () => {
    setEtat("envoi");
    setErreur("");
    try {
      const reponse = await fetch("/api/admin/partenariats/niveaux", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tiers }),
      });
      const data = await reponse.json();
      if (!reponse.ok) throw new Error(data?.error || "Enregistrement refusé.");
      // On réaffiche ce que le serveur a réellement retenu : un niveau
      // sans contrepartie y revient masqué, et l'écran doit le montrer.
      setTiers(data.tiers as Tier[]);
      setEtat("ok");
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Enregistrement impossible.");
      setEtat("repos");
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        Les contreparties décrites ici sont lues comme un engagement par les
        structures qui vous contactent. Un niveau n&apos;apparaît sur le site
        qu&apos;une fois coché « visible » et accompagné d&apos;au moins une
        contrepartie.
      </div>

      {tiers.map((tier, i) => (
        <div
          key={i}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center gap-3">
            <input
              value={tier.name}
              onChange={(e) => maj(i, { name: e.target.value })}
              placeholder="Nom du niveau"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
            />
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={tier.isVisible}
                onChange={(e) => maj(i, { isVisible: e.target.checked })}
                className="h-4 w-4"
              />
              Visible sur le site
            </label>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => deplacer(i, -1)}
                disabled={i === 0}
                aria-label="Monter"
                className="rounded-lg border border-slate-300 p-2 disabled:opacity-35"
              >
                <ArrowUpIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => deplacer(i, 1)}
                disabled={i === tiers.length - 1}
                aria-label="Descendre"
                className="rounded-lg border border-slate-300 p-2 disabled:opacity-35"
              >
                <ArrowDownIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setTiers((prev) => prev.filter((_, k) => k !== i));
                  setEtat("repos");
                }}
                aria-label="Supprimer ce niveau"
                className="rounded-lg border border-red-200 p-2 text-red-600"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          <input
            value={tier.audience}
            onChange={(e) => maj(i, { audience: e.target.value })}
            placeholder="À qui il s'adresse (ex. : commerces, artisans et petites entreprises)"
            className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />

          <label className="mt-3 block">
            <span className="text-xs font-medium text-slate-600">
              Contreparties — une par ligne
            </span>
            <textarea
              value={tier.benefits.join("\n")}
              onChange={(e) =>
                maj(i, {
                  benefits: e.target.value.split("\n").map((l) => l.trimStart()),
                })
              }
              rows={4}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            setTiers((prev) => [
              ...prev,
              { key: "", name: "", audience: "", benefits: [], isVisible: false },
            ]);
            setEtat("repos");
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium"
        >
          <PlusIcon className="h-4 w-4" />
          Ajouter un niveau
        </button>

        <button
          type="button"
          onClick={enregistrer}
          disabled={etat === "envoi"}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {etat === "envoi" ? "Enregistrement…" : "Enregistrer"}
        </button>

        {etat === "ok" && (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
            <CheckCircleIcon className="h-5 w-5" />
            Enregistré
          </span>
        )}
        {erreur && (
          <span className="text-sm font-medium text-red-600">{erreur}</span>
        )}
      </div>
    </div>
  );
}
