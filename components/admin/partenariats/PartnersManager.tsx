"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { PlusIcon, XMarkIcon, EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import {
  PARTNER_CATEGORIES,
  PARTNER_CATEGORY_LABELS,
  PARTNER_STATUSES,
  PARTNER_STATUS_LABELS,
  type PartnerCategory,
  type PartnerStatus,
} from "@/lib/partnerships/constants";

export type AdminPartner = {
  _id: string;
  name: string;
  slug: string;
  category: PartnerCategory;
  status: PartnerStatus;
  shortDescription: string;
  websiteUrl: string;
  logoUrl: string;
  isPublished: boolean;
  logoUsageAuthorized: boolean;
  displayOrder: number;
};

export default function PartnersManager({
  initialPartners,
  canWrite,
  canPublish,
}: {
  initialPartners: AdminPartner[];
  canWrite: boolean;
  canPublish: boolean;
}) {
  const [partners, setPartners] = useState(initialPartners);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "ok" | "ko"; text: string } | null>(
    null
  );

  const [name, setName] = useState("");
  const [category, setCategory] = useState<PartnerCategory>("institutionnel");
  const [shortDescription, setShortDescription] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function createPartner() {
    if (name.trim().length < 2) {
      setFeedback({ tone: "ko", text: "Le nom du partenaire est requis." });
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/admin/partenariats/partenaires", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, category, shortDescription, websiteUrl }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        setFeedback({ tone: "ko", text: data?.error ?? "Création impossible." });
        return;
      }

      setPartners((current) => [...current, data.partner]);
      setName("");
      setShortDescription("");
      setWebsiteUrl("");
      setCreating(false);
      setFeedback({
        tone: "ok",
        text: "Fiche créée. Elle reste privée tant qu'elle n'est pas publiée.",
      });
    } catch {
      setFeedback({ tone: "ko", text: "Connexion impossible." });
    } finally {
      setSaving(false);
    }
  }

  async function patchPartner(id: string, payload: Record<string, unknown>) {
    setSaving(true);

    try {
      const response = await fetch(`/api/admin/partenariats/partenaires/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        setFeedback({ tone: "ko", text: data?.error ?? "Modification impossible." });
        return;
      }

      setPartners((current) =>
        current.map((partner) =>
          partner._id === id ? { ...partner, ...data.partner } : partner
        )
      );
      setFeedback({ tone: "ok", text: "Fiche mise à jour." });
    } catch {
      setFeedback({ tone: "ko", text: "Connexion impossible." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {canWrite && (
        <div>
          {creating ? (
            <div className="rounded-[1.5rem] border border-vwa-background/80 bg-white/95 p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-vwa-dark">
                  Nouvelle fiche partenaire
                </h2>
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  aria-label="Annuler"
                  className="rounded-full p-1.5 text-vwa-dark/40 hover:bg-vwa-dark/5"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="p-name" className="mb-1.5 block text-xs font-medium text-vwa-dark/65">
                    Nom officiel *
                  </label>
                  <input
                    id="p-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="w-full rounded-xl border border-vwa-dark/12 px-3.5 py-2.5 text-sm outline-none focus:border-vwa-primary"
                  />
                </div>
                <div>
                  <label htmlFor="p-category" className="mb-1.5 block text-xs font-medium text-vwa-dark/65">
                    Catégorie *
                  </label>
                  <select
                    id="p-category"
                    value={category}
                    onChange={(event) =>
                      setCategory(event.target.value as PartnerCategory)
                    }
                    className="w-full rounded-xl border border-vwa-dark/12 px-3.5 py-2.5 text-sm outline-none focus:border-vwa-primary"
                  >
                    {PARTNER_CATEGORIES.map((value) => (
                      <option key={value} value={value}>
                        {PARTNER_CATEGORY_LABELS[value]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="p-desc" className="mb-1.5 block text-xs font-medium text-vwa-dark/65">
                    Description courte
                  </label>
                  <input
                    id="p-desc"
                    value={shortDescription}
                    onChange={(event) => setShortDescription(event.target.value)}
                    className="w-full rounded-xl border border-vwa-dark/12 px-3.5 py-2.5 text-sm outline-none focus:border-vwa-primary"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="p-url" className="mb-1.5 block text-xs font-medium text-vwa-dark/65">
                    Site internet
                  </label>
                  <input
                    id="p-url"
                    value={websiteUrl}
                    onChange={(event) => setWebsiteUrl(event.target.value)}
                    placeholder="https://exemple.fr"
                    className="w-full rounded-xl border border-vwa-dark/12 px-3.5 py-2.5 text-sm outline-none focus:border-vwa-primary"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={createPartner}
                disabled={saving}
                className="mt-4 rounded-full bg-vwa-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-vwa-primary/90 disabled:opacity-60"
              >
                Créer la fiche
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="inline-flex items-center gap-2 rounded-full bg-vwa-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-vwa-primary/90"
            >
              <PlusIcon className="h-4 w-4" />
              Ajouter un partenaire
            </button>
          )}
        </div>
      )}

      {feedback && (
        <p
          role="status"
          className={`rounded-xl px-4 py-2.5 text-sm ${
            feedback.tone === "ok"
              ? "bg-vwa-green/10 text-vwa-green"
              : "bg-vwa-terracotta/10 text-vwa-terracotta"
          }`}
        >
          {feedback.text}
        </p>
      )}

      {partners.length === 0 ? (
        <p className="rounded-[1.5rem] bg-white/90 px-6 py-12 text-center text-sm text-vwa-dark/55">
          Aucune fiche partenaire pour l&apos;instant. La page publique affiche un
          message d&apos;invitation tant qu&apos;aucun partenaire n&apos;est publié.
        </p>
      ) : (
        <ul className="space-y-3">
          {partners.map((partner) => (
            <li
              key={partner._id}
              className="flex flex-wrap items-center gap-4 rounded-[1.25rem] border border-vwa-background/80 bg-white/95 p-4"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-vwa-background/70">
                {partner.logoUrl ? (
                  <Image
                    src={partner.logoUrl}
                    alt=""
                    width={44}
                    height={44}
                    className="max-h-9 w-auto object-contain"
                  />
                ) : (
                  <span className="text-sm font-bold text-vwa-dark/35">
                    {partner.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="min-w-[180px] flex-1">
                <p className="font-semibold text-vwa-dark">{partner.name}</p>
                <p className="text-xs text-vwa-dark/55">
                  {PARTNER_CATEGORY_LABELS[partner.category]} ·{" "}
                  {PARTNER_STATUS_LABELS[partner.status]}
                </p>
              </div>

              {canWrite && (
                <select
                  value={partner.status}
                  disabled={saving}
                  onChange={(event) =>
                    patchPartner(partner._id, { status: event.target.value })
                  }
                  aria-label={`Statut de ${partner.name}`}
                  className="rounded-full border border-vwa-dark/12 bg-white px-3 py-1.5 text-xs outline-none focus:border-vwa-primary disabled:opacity-60"
                >
                  {PARTNER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {PARTNER_STATUS_LABELS[status]}
                    </option>
                  ))}
                </select>
              )}

              {canWrite && (
                <label className="flex items-center gap-1.5 text-xs text-vwa-dark/65">
                  <input
                    type="checkbox"
                    checked={partner.logoUsageAuthorized}
                    disabled={saving}
                    onChange={(event) =>
                      patchPartner(partner._id, {
                        logoUsageAuthorized: event.target.checked,
                      })
                    }
                    className="h-3.5 w-3.5 accent-[#1D5B6B]"
                  />
                  Logo autorisé
                </label>
              )}

              {canPublish ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    patchPartner(partner._id, { isPublished: !partner.isPublished })
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
                    partner.isPublished
                      ? "bg-vwa-green/15 text-vwa-green"
                      : "bg-vwa-dark/8 text-vwa-dark/60"
                  }`}
                >
                  {partner.isPublished ? (
                    <>
                      <EyeIcon className="h-4 w-4" />
                      Publié
                    </>
                  ) : (
                    <>
                      <EyeSlashIcon className="h-4 w-4" />
                      Hors ligne
                    </>
                  )}
                </button>
              ) : (
                <span className="rounded-full bg-vwa-dark/8 px-3 py-1.5 text-xs text-vwa-dark/55">
                  {partner.isPublished ? "Publié" : "Hors ligne"}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
