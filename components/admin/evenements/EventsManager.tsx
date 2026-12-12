"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  PlusIcon,
  XMarkIcon,
  EyeIcon,
  EyeSlashIcon,
  PencilSquareIcon,
  ExclamationTriangleIcon,
  ArrowTopRightOnSquareIcon,
} from "@heroicons/react/24/outline";

export type AdminEvent = {
  _id: string;
  slug: string;
  title: string;
  category: string;
  tag: string;
  startDate: string | null;
  endDate: string | null;
  dateLabel: string;
  timeLabel: string;
  location: string;
  price: string;
  shortDescription: string;
  aboutHeadline: string;
  description: string;
  image: string;
  paymentUrl: string;
  maxPlaces: number | null;
  highlights: string[];
  audiencePoints: string[];
  isPreview: boolean;
  program: { time: string; label: string }[];
  speakers: { name: string; role?: string }[];
  isDateConfirmed: boolean;
  isPublished: boolean;
  displayOrder: number;
};

type Draft = {
  slug: string;
  title: string;
  category: string;
  tag: string;
  startDate: string;
  endDate: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  price: string;
  shortDescription: string;
  aboutHeadline: string;
  description: string;
  image: string;
  paymentUrl: string;
  maxPlaces: string;
  highlights: string;
  audiencePoints: string;
  isPreview: boolean;
  /** Une ligne par créneau, au format « 18h30 — Accueil du public ». */
  program: string;
  /** Une ligne par intervenant, au format « Nom — rôle ». */
  speakers: string;
  isDateConfirmed: boolean;
};

const EMPTY: Draft = {
  slug: "",
  title: "",
  category: "",
  tag: "",
  startDate: "",
  endDate: "",
  dateLabel: "",
  timeLabel: "",
  location: "Maison des Associations, Tours",
  price: "",
  shortDescription: "",
  aboutHeadline: "",
  description: "",
  image: "/images/evenements/",
  paymentUrl: "",
  maxPlaces: "",
  highlights: "",
  audiencePoints: "",
  isPreview: false,
  program: "",
  speakers: "",
  isDateConfirmed: false,
};

const input =
  "w-full rounded-xl border border-vwa-dark/12 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-vwa-primary focus:ring-2 focus:ring-vwa-primary/15";
const label = "mb-1.5 block text-xs font-medium text-vwa-dark/65";

/**
 * « 18h30 — Accueil du public » -> { time, label }.
 *
 * Le séparateur accepte le tiret long, le tiret court et le
 * deux-points, parce que personne ne tape le même. Une ligne sans
 * séparateur est ignorée plutôt que devinée : le serveur écarte de
 * toute façon les créneaux incomplets.
 */
function parseProgram(value: string): { time: string; label: string }[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(.+?)\s*(?:—|–|-|:)\s*(.+)$/);
      if (!match) return null;
      return { time: match[1].trim(), label: match[2].trim() };
    })
    .filter((slot): slot is { time: string; label: string } => slot !== null);
}

/** « Nom — rôle » -> { name, role }. Le rôle est facultatif. */
function parseSpeakers(value: string): { name: string; role?: string }[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(.+?)\s*(?:—|–|-)\s*(.+)$/);
      return match
        ? { name: match[1].trim(), role: match[2].trim() }
        : { name: line };
    });
}

/** "2027-02-14T19:00" -> "Dimanche 14 février 2027", pour l'aide à la saisie. */
function frenchLabelFromInput(value: string): string | null {
  if (!value) return null;
  const date = new Date(`${value}:00Z`);
  if (Number.isNaN(date.getTime())) return null;

  const jours = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const mois = [
    "janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre",
  ];

  return `${jours[date.getUTCDay()]} ${date.getUTCDate()} ${mois[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

function toInputValue(iso: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 16);
}

export default function EventsManager({
  initialEvents,
  canWrite,
  canPublish,
}: {
  initialEvents: AdminEvent[];
  canWrite: boolean;
  canPublish: boolean;
}) {
  const [events, setEvents] = useState(initialEvents);
  const [editing, setEditing] = useState<AdminEvent | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ tone: "ok" | "ko"; text: string } | null>(
    null
  );

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 5000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const suggestion = useMemo(
    () => frenchLabelFromInput(draft.startDate),
    [draft.startDate]
  );

  const sansDate = events.filter((e) => !e.startDate).length;

  function openCreate() {
    setDraft(EMPTY);
    setFieldErrors({});
    setEditing(null);
    setCreating(true);
  }

  function openEdit(event: AdminEvent) {
    setDraft({
      slug: event.slug,
      title: event.title,
      category: event.category ?? "",
      tag: event.tag ?? "",
      startDate: toInputValue(event.startDate),
      endDate: toInputValue(event.endDate),
      dateLabel: event.dateLabel ?? "",
      timeLabel: event.timeLabel ?? "",
      location: event.location ?? "",
      price: event.price ?? "",
      shortDescription: event.shortDescription ?? "",
      description: event.description ?? "",
      image: event.image ?? "",
      paymentUrl: event.paymentUrl ?? "",
      maxPlaces: event.maxPlaces ? String(event.maxPlaces) : "",
      highlights: (event.highlights ?? []).join("\n"),
      audiencePoints: (event.audiencePoints ?? []).join("\n"),
      aboutHeadline: event.aboutHeadline ?? "",
      isPreview: event.isPreview ?? false,
      program: (event.program ?? [])
        .map((slot) => `${slot.time} — ${slot.label}`)
        .join("\n"),
      speakers: (event.speakers ?? [])
        .map((p) => (p.role ? `${p.name} — ${p.role}` : p.name))
        .join("\n"),
      isDateConfirmed: event.isDateConfirmed ?? false,
    });
    setFieldErrors({});
    setCreating(false);
    setEditing(event);
  }

  function closePanel() {
    setEditing(null);
    setCreating(false);
    setFieldErrors({});
  }

  async function save(confirmSlugChange = false) {
    setSaving(true);
    setFieldErrors({});

    const payload = {
      ...draft,
      startDate: draft.startDate ? `${draft.startDate}:00` : "",
      endDate: draft.endDate ? `${draft.endDate}:00` : "",
      maxPlaces: draft.maxPlaces === "" ? null : Number(draft.maxPlaces),
      highlights: draft.highlights.split("\n").map((l) => l.trim()).filter(Boolean),
      audiencePoints: draft.audiencePoints
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      program: parseProgram(draft.program),
      speakers: parseSpeakers(draft.speakers),
      isDateConfirmed: draft.isDateConfirmed,
      ...(confirmSlugChange ? { confirmSlugChange: true } : {}),
    };

    const url = editing
      ? `/api/admin/evenements/${editing._id}`
      : "/api/admin/evenements";

    try {
      const response = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        // Changement de slug sur une fiche en ligne : on demande
        // confirmation plutôt que de casser une URL indexée.
        if (result?.needsSlugConfirmation) {
          const ok = window.confirm(`${result.error}\n\nContinuer malgré tout ?`);
          if (ok) {
            setSaving(false);
            return save(true);
          }
          setSaving(false);
          return;
        }

        setFieldErrors(result?.fieldErrors ?? {});
        setFeedback({ tone: "ko", text: result?.error ?? "Enregistrement impossible." });
        return;
      }

      setEvents((current) =>
        editing
          ? current.map((e) => (e._id === editing._id ? { ...e, ...result.event } : e))
          : [...current, result.event]
      );

      setFeedback({
        tone: "ok",
        text: editing
          ? "Événement enregistré."
          : "Événement créé. Il reste hors ligne tant qu'il n'est pas publié.",
      });
      closePanel();
    } catch {
      setFeedback({ tone: "ko", text: "Connexion impossible." });
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(event: AdminEvent) {
    setSaving(true);

    try {
      const response = await fetch(`/api/admin/evenements/${event._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !event.isPublished }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        setFeedback({ tone: "ko", text: result?.error ?? "Opération impossible." });
        return;
      }

      setEvents((current) =>
        current.map((e) => (e._id === event._id ? { ...e, ...result.event } : e))
      );
      setFeedback({
        tone: "ok",
        text: result.event.isPublished
          ? "Événement publié sur le site."
          : "Événement retiré du site.",
      });
    } catch {
      setFeedback({ tone: "ko", text: "Connexion impossible." });
    } finally {
      setSaving(false);
    }
  }

  const panelOpen = creating || editing !== null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-vwa-dark/65">
          {events.length} événement{events.length > 1 ? "s" : ""} ·{" "}
          {events.filter((e) => e.isPublished).length} en ligne
        </p>

        {canWrite && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-vwa-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-vwa-primary/90"
          >
            <PlusIcon className="h-4 w-4" />
            Ajouter un événement
          </button>
        )}
      </div>

      {sansDate > 0 && (
        <p className="flex items-start gap-2 rounded-xl bg-vwa-accent/10 px-4 py-3 text-xs text-vwa-dark/75">
          <ExclamationTriangleIcon className="mt-px h-4 w-4 shrink-0 text-vwa-accent" />
          <span>
            {sansDate} événement{sansDate > 1 ? "s" : ""} sans date de début.
            Google ne peut pas les afficher en résultats enrichis tant que la
            date n&apos;est pas renseignée.
          </span>
        </p>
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

      <ul className="space-y-3">
        {events.map((event) => (
          <li
            key={event._id}
            className="flex flex-wrap items-center gap-4 rounded-[1.25rem] border border-vwa-background/80 bg-white/95 p-4"
          >
            <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-vwa-background/70">
              {event.image && (
                <Image
                  src={event.image}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              )}
            </div>

            <div className="min-w-[200px] flex-1">
              <p className="font-semibold text-vwa-dark">{event.title}</p>
              <p className="text-xs text-vwa-dark/55">
                {event.dateLabel}
                {event.timeLabel ? ` · ${event.timeLabel}` : ""}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-vwa-dark/40">
                /evenements/{event.slug}
                {event.isPublished && (
                  <Link
                    href={`/evenements/${event.slug}`}
                    target="_blank"
                    className="text-vwa-primary hover:underline"
                  >
                    <ArrowTopRightOnSquareIcon className="h-3 w-3" />
                  </Link>
                )}
              </p>
            </div>

            {!event.startDate && (
              <span className="rounded-full bg-vwa-accent/15 px-2.5 py-1 text-[11px] font-medium text-vwa-accent">
                Sans date
              </span>
            )}

            {canWrite && (
              <button
                type="button"
                onClick={() => openEdit(event)}
                className="inline-flex items-center gap-1.5 rounded-full border border-vwa-dark/12 px-3.5 py-1.5 text-xs font-medium text-vwa-dark/70 transition hover:border-vwa-primary/40 hover:text-vwa-primary"
              >
                <PencilSquareIcon className="h-4 w-4" />
                Modifier
              </button>
            )}

            {canPublish ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => togglePublish(event)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
                  event.isPublished
                    ? "bg-vwa-green/15 text-vwa-green"
                    : "bg-vwa-dark/8 text-vwa-dark/60"
                }`}
              >
                {event.isPublished ? (
                  <>
                    <EyeIcon className="h-4 w-4" />
                    En ligne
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
                {event.isPublished ? "En ligne" : "Hors ligne"}
              </span>
            )}
          </li>
        ))}
      </ul>

      {/* Panneau d'édition */}
      {panelOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-vwa-dark/40 backdrop-blur-sm"
          onClick={closePanel}
          role="dialog"
          aria-modal="true"
          aria-label={editing ? "Modifier l'événement" : "Nouvel événement"}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <h2 className="text-xl font-extrabold text-vwa-dark">
                {editing ? "Modifier l'événement" : "Nouvel événement"}
              </h2>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Fermer"
                className="rounded-full p-2 text-vwa-dark/40 transition hover:bg-vwa-dark/5"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className={label} htmlFor="ev-title">Titre *</label>
                <input
                  id="ev-title"
                  className={input}
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                />
                {fieldErrors.title && (
                  <p className="mt-1 text-xs text-vwa-terracotta">{fieldErrors.title}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label} htmlFor="ev-start">Début (date et heure)</label>
                  <input
                    id="ev-start"
                    type="datetime-local"
                    className={input}
                    value={draft.startDate}
                    onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                  />
                  {fieldErrors.startDate && (
                    <p className="mt-1 text-xs text-vwa-terracotta">
                      {fieldErrors.startDate}
                    </p>
                  )}
                </div>
                <div>
                  <label className={label} htmlFor="ev-end">Fin (facultatif)</label>
                  <input
                    id="ev-end"
                    type="datetime-local"
                    className={input}
                    value={draft.endDate}
                    onChange={(e) => setDraft({ ...draft, endDate: e.target.value })}
                  />
                  {fieldErrors.endDate && (
                    <p className="mt-1 text-xs text-vwa-terracotta">
                      {fieldErrors.endDate}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className={label} htmlFor="ev-datelabel">
                  Date affichée sur le site *
                </label>
                <input
                  id="ev-datelabel"
                  className={input}
                  placeholder="Samedi 14 février 2027, ou « Prévu en février 2027 »"
                  value={draft.dateLabel}
                  onChange={(e) => setDraft({ ...draft, dateLabel: e.target.value })}
                />
                {suggestion && draft.dateLabel !== suggestion && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, dateLabel: suggestion })}
                    className="mt-1.5 text-xs text-vwa-primary hover:underline"
                  >
                    Utiliser « {suggestion} »
                  </button>
                )}
                {fieldErrors.dateLabel && (
                  <p className="mt-1 text-xs text-vwa-terracotta">
                    {fieldErrors.dateLabel}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label} htmlFor="ev-time">Horaire affiché</label>
                  <input
                    id="ev-time"
                    className={input}
                    placeholder="19h00 – 23h00"
                    value={draft.timeLabel}
                    onChange={(e) => setDraft({ ...draft, timeLabel: e.target.value })}
                  />
                </div>
                <div>
                  <label className={label} htmlFor="ev-price">Tarif</label>
                  <input
                    id="ev-price"
                    className={input}
                    placeholder="Gratuit, 12 €, À confirmer…"
                    value={draft.price}
                    onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className={label} htmlFor="ev-location">Lieu *</label>
                <input
                  id="ev-location"
                  className={input}
                  value={draft.location}
                  onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                />
                {fieldErrors.location && (
                  <p className="mt-1 text-xs text-vwa-terracotta">
                    {fieldErrors.location}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label} htmlFor="ev-category">Catégorie</label>
                  <input
                    id="ev-category"
                    className={input}
                    placeholder="Atelier, Soirée culturelle…"
                    value={draft.category}
                    onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  />
                </div>
                <div>
                  <label className={label} htmlFor="ev-tag">Étiquette</label>
                  <input
                    id="ev-tag"
                    className={input}
                    value={draft.tag}
                    onChange={(e) => setDraft({ ...draft, tag: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className={label} htmlFor="ev-image">Image *</label>
                <input
                  id="ev-image"
                  className={input}
                  placeholder="/images/evenements/mon-evenement.webp"
                  value={draft.image}
                  onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                />
                <p className="mt-1 text-[11px] text-vwa-dark/45">
                  Le fichier doit exister dans le dossier public du site.
                </p>
                {fieldErrors.image && (
                  <p className="mt-1 text-xs text-vwa-terracotta">{fieldErrors.image}</p>
                )}
              </div>

              <div>
                <label className={label} htmlFor="ev-short">Description courte</label>
                <textarea
                  id="ev-short"
                  rows={2}
                  className={input}
                  value={draft.shortDescription}
                  onChange={(e) =>
                    setDraft({ ...draft, shortDescription: e.target.value })
                  }
                />
              </div>

              <div>
                <label className={label} htmlFor="ev-headline">
                  Accroche de la section « À propos »
                </label>
                <input
                  id="ev-headline"
                  className={input}
                  maxLength={120}
                  placeholder="Au rythme de nos racines."
                  value={draft.aboutHeadline}
                  onChange={(e) =>
                    setDraft({ ...draft, aboutHeadline: e.target.value })
                  }
                />
                <p className="mt-1 text-[11px] text-vwa-dark/45">
                  Une phrase courte, propre à cet événement. Laissée vide, la
                  fiche affiche simplement « À propos de l&apos;événement ».
                </p>
              </div>

              <div>
                <label className={label} htmlFor="ev-desc">Description complète *</label>
                <textarea
                  id="ev-desc"
                  rows={6}
                  className={input}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                />
                {fieldErrors.description && (
                  <p className="mt-1 text-xs text-vwa-terracotta">
                    {fieldErrors.description}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label} htmlFor="ev-highlights">
                    Points forts (une ligne par point)
                  </label>
                  <textarea
                    id="ev-highlights"
                    rows={4}
                    className={input}
                    value={draft.highlights}
                    onChange={(e) => setDraft({ ...draft, highlights: e.target.value })}
                  />
                </div>
                <div>
                  <label className={label} htmlFor="ev-audience">
                    Public concerné (une ligne par point)
                  </label>
                  <textarea
                    id="ev-audience"
                    rows={4}
                    className={input}
                    value={draft.audiencePoints}
                    onChange={(e) =>
                      setDraft({ ...draft, audiencePoints: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label} htmlFor="ev-payment">Lien de paiement</label>
                  <input
                    id="ev-payment"
                    className={input}
                    placeholder="https://www.helloasso.com/…"
                    value={draft.paymentUrl}
                    onChange={(e) => setDraft({ ...draft, paymentUrl: e.target.value })}
                  />
                </div>
                <div>
                  <label className={label} htmlFor="ev-places">Places maximum</label>
                  <input
                    id="ev-places"
                    type="number"
                    min={0}
                    className={input}
                    value={draft.maxPlaces}
                    onChange={(e) => setDraft({ ...draft, maxPlaces: e.target.value })}
                  />
                </div>
              </div>

              {/* Programme et intervenants : la fiche publique masque
                  chaque section tant que son champ est vide. Ne rien
                  pré-remplir avec des horaires ou des noms d'exemple,
                  ils seraient lus comme de la programmation réelle. */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label} htmlFor="ev-program">
                    Programme — une ligne par créneau
                  </label>
                  <textarea
                    id="ev-program"
                    rows={5}
                    className={input}
                    placeholder={"18h30 — Accueil du public\n19h00 — Ouverture de la soirée"}
                    value={draft.program}
                    onChange={(e) => setDraft({ ...draft, program: e.target.value })}
                  />
                  <p className="mt-1 text-[11px] text-vwa-dark/45">
                    Format « heure — intitulé ». Laissé vide, le
                    programme n&apos;apparaît pas sur la fiche.
                  </p>
                </div>

                <div>
                  <label className={label} htmlFor="ev-speakers">
                    Intervenants — une ligne par participation
                  </label>
                  <textarea
                    id="ev-speakers"
                    rows={5}
                    className={input}
                    placeholder={"Collectif Untel — percussions\nPrénom Nom — conteuse"}
                    value={draft.speakers}
                    onChange={(e) => setDraft({ ...draft, speakers: e.target.value })}
                  />
                  <p className="mt-1 text-[11px] text-vwa-dark/45">
                    Format « nom — rôle ». N&apos;y mettre que des
                    participations confirmées : la fiche les annonce au
                    public.
                  </p>
                </div>
              </div>

              <div>
                <label className={label} htmlFor="ev-slug">Slug (URL publique)</label>
                <input
                  id="ev-slug"
                  className={input}
                  placeholder="deduit-du-titre"
                  value={draft.slug}
                  onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                />
                <p className="mt-1 text-[11px] text-vwa-dark/45">
                  /evenements/{draft.slug || "…"} — modifier ce champ sur un
                  événement en ligne casse une URL déjà indexée.
                </p>
                {fieldErrors.slug && (
                  <p className="mt-1 text-xs text-vwa-terracotta">{fieldErrors.slug}</p>
                )}
              </div>

              <label className="flex items-start gap-2.5 rounded-xl bg-vwa-background/60 px-4 py-3 text-sm text-vwa-dark/75">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 accent-[#1D5B6B]"
                  checked={draft.isPreview}
                  onChange={(e) => setDraft({ ...draft, isPreview: e.target.checked })}
                />
                <span>
                  Programmation prévisionnelle — dates et modalités non
                  confirmées. Le bouton d&apos;inscription est masqué.
                </span>
              </label>

              {/* Ce drapeau commande l'ajout au calendrier. Sans lui,
                  la fiche diffusait la date de tri comme si elle avait
                  été annoncée. */}
              <label className="flex items-start gap-2.5 rounded-xl bg-vwa-background/60 px-4 py-3 text-sm text-vwa-dark/75">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 accent-[#1D5B6B]"
                  checked={draft.isDateConfirmed}
                  onChange={(e) =>
                    setDraft({ ...draft, isDateConfirmed: e.target.checked })
                  }
                />
                <span>
                  Date et heure arrêtées — elles peuvent être annoncées.
                  Tant que c&apos;est décoché, la date de début ne sert
                  qu&apos;au tri et la fiche n&apos;offre ni ajout au
                  calendrier ni fichier .ics.
                </span>
              </label>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-vwa-dark/8 pt-5">
              <button
                type="button"
                onClick={closePanel}
                className="rounded-full border border-vwa-dark/15 px-5 py-2.5 text-sm font-medium text-vwa-dark/70"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => save()}
                className="rounded-full bg-gradient-to-r from-vwa-primary to-vwa-dark px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
