"use client";

// components/events/fiche/FicheEvenementClient.tsx
// =========================================================
// Fiche d'un événement — mise en page.
//
// Les sections suivent la maquette : fil d'Ariane et héros, « À
// propos », « Ce qui vous attend », programme, intervenants, bandeau
// de citation, suggestions, et en colonne de droite les informations
// pratiques, l'appel à l'action, l'agenda et le partage.
//
// Quatre règles d'honnêteté tiennent cette fiche, toutes reprises du
// fichier de règles du pack :
//
// 1. Le programme et les intervenants viennent de la base. Tant
//    qu'ils sont vides, leurs sections n'existent pas. Aucun horaire
//    ni nom d'exemple n'est écrit en dur ici.
//
// 2. L'ajout au calendrier n'apparaît que si la date est confirmée
//    en administration. Sinon startDate ne sert qu'au tri, et la
//    diffuser mettrait dans l'agenda des gens une date que
//    l'association n'a jamais annoncée.
//
// 3. Tant que les inscriptions ne sont pas ouvertes, la fiche ne
//    propose pas de s'inscrire mais d'être prévenu — et la demande
//    est réellement enregistrée.
//
// 4. Les réunions internes n'ont ni inscription, ni partage, ni
//    suggestions : ce ne sont pas des rendez-vous publics.
// =========================================================

import { useCallback, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Accessibility,
  ArrowRight,
  Bell,
  CalendarPlus,
  Clock,
  Info,
  MapPin,
  Ticket,
  Users,
} from "lucide-react";
import type { Event } from "@/data/events";
import {
  ACTIVITES,
  accentFiche,
  estInterne,
  visuelsFiche,
} from "../constants/fichePresentation";
import { EVENT_CARD_PHOTOS } from "../constants/eventPresentation";
import EventAlertForm from "../EventAlertForm";
import PartageEvenement from "./PartageEvenement";

/** Éclaircit une couleur hexadécimale vers le blanc. */
function eclaircir(hex: string, part: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255;
  const v = (n >> 8) & 255;
  const b = n & 255;
  const vers = (c: number) => Math.round(c + (255 - c) * part);
  return `rgb(${vers(r)}, ${vers(v)}, ${vers(b)})`;
}

export default function FicheEvenementClient({
  event,
  suggestions,
}: {
  event: Event;
  suggestions: Event[];
}) {
  const accent = accentFiche(event.slug);
  const visuels = visuelsFiche(event.slug);
  const interne = estInterne(event.category);

  const activites = ACTIVITES[event.slug] ?? [];
  const highlights = event.highlights ?? [];
  const programme = event.program ?? [];
  const intervenants = event.speakers ?? [];

  // L'agenda n'est proposé que si la date est arrêtée. Voir la règle
  // 2 en tête de fichier.
  const dateUtilisable = Boolean(event.isDateConfirmed && event.startDate);

  const inscriptionsOuvertes = Boolean(event.paymentUrl) && !event.isPreview;

  const paragraphes = useMemo(
    () =>
      event.description
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
    [event.description],
  );

  const telechargerIcs = useCallback(() => {
    if (!dateUtilisable || !event.startDate) return;

    const enUtc = (valeur: string) =>
      `${valeur.replace(/[-:]/g, "").replace(/\.\d{3}/, "").slice(0, 15)}`;

    const lignes = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Vwa Kiltirel//Evenements//FR",
      "BEGIN:VEVENT",
      `UID:${event.slug}@vwakiltirel-asso.org`,
      `DTSTART:${enUtc(event.startDate)}`,
      ...(event.endDate ? [`DTEND:${enUtc(event.endDate)}`] : []),
      `SUMMARY:${event.title}`,
      `LOCATION:${event.location}`,
      `DESCRIPTION:${(event.shortDescription ?? "").replace(/\n/g, " ")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ];

    const blob = new Blob([lignes.join("\r\n")], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const lien = document.createElement("a");
    lien.href = url;
    lien.download = `${event.slug}.ics`;
    document.body.appendChild(lien);
    lien.click();
    document.body.removeChild(lien);
    URL.revokeObjectURL(url);
  }, [dateUtilisable, event]);

  const lienGoogleAgenda = useMemo(() => {
    if (!dateUtilisable || !event.startDate) return null;
    const nettoyer = (v: string) =>
      v.replace(/[-:]/g, "").replace(/\.\d{3}/, "").slice(0, 15);
    const debut = nettoyer(event.startDate);
    const fin = event.endDate ? nettoyer(event.endDate) : debut;
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: event.title,
      dates: `${debut}/${fin}`,
      location: event.location,
      details: event.shortDescription ?? "",
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }, [dateUtilisable, event]);

  const infos = [
    {
      icone: CalendarPlus,
      titre: "Date",
      valeur: event.isDateConfirmed
        ? event.date
        : `${event.date} — à confirmer`,
    },
    { icone: Clock, titre: "Horaires", valeur: event.time },
    { icone: MapPin, titre: "Lieu", valeur: event.location },
    { icone: Ticket, titre: "Tarif", valeur: event.price },
    ...(event.audiencePoints?.length
      ? [
          {
            icone: Users,
            titre: "Public concerné",
            valeur: event.audiencePoints.join(", "),
          },
        ]
      : []),
    {
      icone: Accessibility,
      titre: "Accessibilité",
      valeur: "Informations à venir",
    },
  ];

  return (
    <div className="relative ml-[calc(50%-50vw)] mr-[calc(50%-50vw)] -mt-6 mb-[-5rem] overflow-hidden">
      {/* ============ HÉROS ============ */}
      <section
        className="relative isolate overflow-hidden"
        style={{ backgroundColor: accent }}
      >
        <div className="absolute inset-y-0 left-0 z-20 w-9 opacity-90 sm:w-12">
          <Image
            src="/images/membre/ornements/frise-verticale.webp"
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>

        {/* Deux cadrages du même héros : panoramique au-delà de
            640 px, portrait en dessous.

            Chaque variante déclare dans `sizes` la largeur
            qu'elle occupe VRAIMENT, soit 1 px quand son point de
            rupture la masque. Avec « 100vw » des deux côtés, le
            navigateur téléchargeait l'image pleine largeur même
            invisible — c'est ce que Next signalait en
            développement. */}
        <div className="absolute inset-0">
          <Image
            src={visuels?.hero ?? event.image}
            alt=""
            fill
            priority
            sizes="(max-width: 639px) 1px, 100vw"
            className="hidden object-cover object-[70%_center] sm:block"
          />
          <Image
            src={visuels?.heroMobile ?? visuels?.hero ?? event.image}
            alt=""
            fill
            priority
            sizes="(min-width: 640px) 1px, 100vw"
            className="object-cover object-center sm:hidden"
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(90deg, ${accent}F2 0%, ${accent}D9 45%, ${accent}59 100%)`,
          }}
          aria-hidden="true"
        />

        <div className="relative z-20 mx-auto w-full max-w-6xl px-11 pb-12 pt-7 sm:px-14 sm:pb-14 sm:pt-8">
          <nav
            aria-label="Fil d'Ariane"
            className="flex flex-wrap items-center gap-2 text-[12px] text-white/70"
          >
            <Link href="/" className="transition hover:text-white">
              Accueil
            </Link>
            <span aria-hidden="true">›</span>
            <Link href="/evenements" className="transition hover:text-white">
              Événements
            </Link>
            <span aria-hidden="true">›</span>
            <span className="text-white/90">{event.title}</span>
          </nav>

          <div className="mt-7 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DB9509]">
              {event.category ?? "Événement"} — Saison 2027
            </p>

            <h1 className="titre mt-3 text-[2.1rem] font-bold leading-[1.06] text-white sm:text-5xl">
              {event.title}
            </h1>

            {event.shortDescription && (
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/85">
                {event.shortDescription}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px] text-white/85">
              <span className="inline-flex items-center gap-2">
                <CalendarPlus
                  className="h-4 w-4 text-[#DB9509]"
                  aria-hidden="true"
                />
                {event.date}
              </span>
              <span className="hidden h-4 w-px bg-white/25 sm:block" />
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#DB9509]" aria-hidden="true" />
                {event.location}
              </span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {/* Une réunion interne n'appelle aucune action du
                  public : ni inscription, ni alerte. */}
              {!interne &&
                (inscriptionsOuvertes ? (
                  <a
                    href={event.paymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#D8640B] to-[#A43C04] px-6 py-3.5 text-sm font-semibold text-white transition hover:brightness-110"
                  >
                    <Ticket className="h-4 w-4" aria-hidden="true" />
                    S&apos;inscrire à l&apos;événement
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <a
                    href="#alerte"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#D8640B] to-[#A43C04] px-6 py-3.5 text-sm font-semibold text-white transition hover:brightness-110"
                  >
                    <Bell className="h-4 w-4" aria-hidden="true" />
                    Être informé de l&apos;ouverture des inscriptions
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ))}

              {interne ? (
                <span className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white/90">
                  <Info className="h-4 w-4" aria-hidden="true" />
                  Réunion interne
                </span>
              ) : (
                event.isPreview && (
                  <span className="inline-flex items-center rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white/90">
                    Événement prévisionnel
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============ CORPS ============ */}
      <div className="mx-auto grid w-full max-w-6xl gap-9 px-6 pt-11 sm:px-10 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] lg:gap-10">
        {/* -------- Colonne principale -------- */}
        <div>
          {/* ---- À propos ----
              L'accroche est saisie par événement. Sans elle, la
              section porte son titre générique : emprunter
              l'accroche d'un autre événement mettrait la même phrase
              sur onze fiches différentes. */}
          <section>
            {event.aboutHeadline && (
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: accent }}
              >
                À propos de l&apos;événement
              </p>
            )}

            <div className="mt-3 grid gap-6 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] sm:items-start">
              <div>
                <h2 className="titre text-3xl font-bold leading-tight text-[#421B10] sm:text-[2.1rem]">
                  {event.aboutHeadline || "À propos de l'événement"}
                </h2>
                <span
                  className="mt-4 block h-1 w-14 rounded-full"
                  style={{ backgroundColor: "#DB9509" }}
                />

                {paragraphes.map((paragraphe) => (
                  <p
                    key={paragraphe.slice(0, 40)}
                    className="mt-4 text-[14.5px] leading-relaxed text-vwa-dark/80"
                  >
                    {paragraphe}
                  </p>
                ))}
              </div>

              {visuels?.aPropos && (
                <div className="relative aspect-[4/3] overflow-hidden rounded-[0.9rem] shadow-[0_14px_34px_rgba(28,22,18,0.16)]">
                  <Image
                    src={visuels.aPropos}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 32vw"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </section>

          {/* ---- Ce qui vous attend ---- */}
          {activites.length > 0 && (
            <section className="mt-11">
              <h2 className="titre text-3xl font-bold text-[#421B10] sm:text-[2.1rem]">
                Ce qui vous attend
              </h2>
              <span className="mt-4 block h-1 w-14 rounded-full bg-[#DB9509]" />

              <ul className="mt-7 grid gap-5 sm:grid-cols-3">
                {activites.map(({ titre, icone: Icone }, index) => (
                  <li
                    key={titre}
                    className="overflow-hidden rounded-[0.9rem] border border-[#E8D8C0] bg-[#FFFCF6] shadow-[0_3px_9px_rgba(66,27,16,0.07)]"
                  >
                    {visuels?.activites[index] && (
                      <div className="relative aspect-[3/2]">
                        <Image
                          src={visuels.activites[index]}
                          alt=""
                          fill
                          sizes="(max-width: 640px) 100vw, 30vw"
                          className="object-cover"
                        />
                      </div>
                    )}

                    <div className="relative p-4 pt-7">
                      <span
                        className="absolute -top-5 left-4 flex h-10 w-10 items-center justify-center rounded-full text-white shadow-md"
                        style={{ backgroundColor: accent }}
                      >
                        <Icone className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h3 className="titre text-[17px] font-bold leading-snug text-[#421B10]">
                        {titre}
                      </h3>
                      {highlights[index] && (
                        <p className="mt-1.5 text-[13px] leading-snug text-vwa-dark/70">
                          {highlights[index]}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* ---- Programme ---- */}
          {/* Absent tant que rien n'est saisi en administration. */}
          {programme.length > 0 && (
            <section className="mt-11">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="titre text-3xl font-bold text-[#421B10] sm:text-[2.1rem]">
                  {event.isPreview ? "Programme prévisionnel" : "Programme"}
                </h2>
                {event.isPreview && (
                  <p className="text-[13px] text-vwa-dark/60">
                    Horaires et intervenants à confirmer
                  </p>
                )}
              </div>
              <span className="mt-4 block h-1 w-14 rounded-full bg-[#DB9509]" />

              <ol className="mt-7 grid gap-4 rounded-[0.9rem] border border-[#E8D8C0] bg-[#FFFCF6] p-5 sm:grid-cols-3 lg:grid-cols-5">
                {programme.map((creneau) => (
                  <li key={`${creneau.time}-${creneau.label}`} className="relative">
                    <span
                      className="block h-3 w-3 rounded-full ring-4"
                      style={{
                        backgroundColor: accent,
                        // @ts-expect-error — propriété Tailwind absente du typage CSS
                        "--tw-ring-color": eclaircir(accent, 0.82),
                      }}
                    />
                    <p className="titre mt-3 text-lg font-bold text-[#421B10]">
                      {creneau.time}
                    </p>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-vwa-dark/70">
                      {creneau.label}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* ---- Intervenants ---- */}
          {intervenants.length > 0 && (
            <section className="mt-11">
              <h2 className="titre text-3xl font-bold text-[#421B10] sm:text-[2.1rem]">
                Avec la participation de
              </h2>
              <span className="mt-4 block h-1 w-14 rounded-full bg-[#DB9509]" />

              <ul className="mt-7 grid gap-5 sm:grid-cols-2">
                {intervenants.map((personne) => (
                  <li
                    key={personne.name}
                    className="flex items-stretch gap-4 overflow-hidden rounded-[0.9rem] border border-[#E8D8C0] bg-[#FFFCF6]"
                  >
                    {personne.image && (
                      <div className="relative w-32 shrink-0">
                        <Image
                          src={personne.image}
                          alt=""
                          fill
                          sizes="128px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="py-4 pr-4">
                      <h3 className="titre text-[17px] font-bold leading-snug text-[#421B10]">
                        {personne.name}
                      </h3>
                      {personne.role && (
                        <p className="mt-1 text-[13px] leading-snug text-vwa-dark/70">
                          {personne.role}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* ---- Bandeau de citation ----
              Absent des réunions internes : « un moment de culture et
              de partage » ne décrit pas une réunion de bureau. */}
          {!interne && (
          <section className="relative mt-11 overflow-hidden rounded-[0.9rem] border border-[#E8D8C0] bg-[#FDF3DE] px-6 py-6 sm:pl-36">
            <div
              className="pointer-events-none absolute -bottom-4 -left-6 hidden w-36 sm:block"
              aria-hidden="true"
            >
              <Image
                src="/images/membre/ornements/hibiscus.webp"
                alt=""
                width={536}
                height={513}
                className="h-auto w-full"
              />
            </div>
            <p className="titre relative text-xl font-bold leading-snug text-[#7E3214] sm:text-[1.6rem]">
              Un moment de culture, de partage et de transmission pour toutes
              les générations.
            </p>
          </section>
          )}

          {/* ---- Suggestions ---- */}
          {/* Masquées sur une réunion interne : on ne renvoie pas le
              public d'une réunion de bureau vers la programmation. */}
          {!interne && suggestions.length > 0 && (
            <section className="mt-11">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="titre text-3xl font-bold text-[#421B10] sm:text-[2.1rem]">
                  À découvrir également
                </h2>
                <Link
                  href="/evenements"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B64B08] transition hover:text-[#421B10]"
                >
                  Voir tous les événements
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <ul className="mt-6 grid gap-5 sm:grid-cols-3">
                {suggestions.map((autre) => (
                  <li key={autre.slug}>
                    <Link
                      href={`/evenements/${autre.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-[0.9rem] border border-[#E8D8C0] bg-[#FFFCF6] shadow-[0_3px_9px_rgba(66,27,16,0.07)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(66,27,16,0.16)]"
                    >
                      <div className="relative aspect-[2.4/1]">
                        <Image
                          src={EVENT_CARD_PHOTOS[autre.slug] ?? autre.image}
                          alt=""
                          fill
                          sizes="(max-width: 640px) 100vw, 30vw"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex flex-1 items-center justify-between gap-3 p-4">
                        <div>
                          <h3 className="titre text-base font-bold leading-snug text-[#421B10]">
                            {autre.title}
                          </h3>
                          <p className="mt-1 text-[12.5px] text-vwa-dark/65">
                            {autre.date}
                          </p>
                        </div>
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E2CFAE] transition group-hover:border-[#B64B08]"
                          style={{ color: accent }}
                        >
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* -------- Colonne latérale -------- */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[0.9rem] border border-[#E8D8C0] bg-[#FFFCF6] p-5 shadow-[0_3px_9px_rgba(66,27,16,0.07)]">
            <h2 className="titre text-2xl font-bold text-[#421B10]">
              Informations pratiques
            </h2>
            <span className="mt-3 block h-1 w-12 rounded-full bg-[#DB9509]" />

            <ul className="mt-5 divide-y divide-[#EFE2CE]">
              {infos.map(({ icone: Icone, titre, valeur }) => (
                <li key={titre} className="flex items-start gap-3 py-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: eclaircir(accent, 0.88),
                      color: accent,
                    }}
                  >
                    <Icone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-[#421B10]">
                      {titre}
                    </p>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-vwa-dark/70">
                      {valeur}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* ---- Alerte ou inscription ---- */}
          {!interne && (
            <div
              id="alerte"
              className="mt-5 scroll-mt-24 rounded-[0.9rem] border border-[#E8D8C0] bg-[#FFFCF6] p-5"
            >
              {inscriptionsOuvertes ? (
                <>
                  <h2 className="titre text-lg font-bold text-[#421B10]">
                    Inscriptions ouvertes
                  </h2>
                  <a
                    href={event.paymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white transition hover:brightness-110"
                    style={{ backgroundColor: accent }}
                  >
                    <Ticket className="h-4 w-4" aria-hidden="true" />
                    S&apos;inscrire
                  </a>
                </>
              ) : (
                <>
                  <h2 className="titre text-lg font-bold text-[#421B10]">
                    Être informé de l&apos;ouverture
                  </h2>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-vwa-dark/70">
                    Les modalités définitives — date, lieu, tarif et
                    inscription — seront communiquées prochainement. Laissez
                    votre adresse pour être prévenu.
                  </p>
                  <div className="mt-4">
                    <EventAlertForm eventSlug={event.slug} accent={accent} />
                  </div>
                </>
              )}
            </div>
          )}

          {/* ---- Agenda ---- */}
          {/* Masqué tant que la date n'est pas confirmée : voir la
              règle 2 en tête de fichier. */}
          {dateUtilisable && (
            <div className="mt-5 rounded-[0.9rem] border border-[#E8D8C0] bg-[#FFFCF6] p-5">
              <h2 className="titre text-lg font-bold text-[#421B10]">
                Ajouter à mon agenda
              </h2>
              <div className="mt-4 space-y-2.5">
                {lienGoogleAgenda && (
                  <a
                    href={lienGoogleAgenda}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#DFCFB9] bg-white px-4 py-2.5 text-sm font-semibold text-[#421B10] transition hover:border-[#B64B08]"
                  >
                    <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                    Google Agenda
                  </a>
                )}
                <button
                  type="button"
                  onClick={telechargerIcs}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#DFCFB9] bg-white px-4 py-2.5 text-sm font-semibold text-[#421B10] transition hover:border-[#B64B08]"
                >
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                  Apple Calendar / autre (.ics)
                </button>
              </div>
            </div>
          )}

          {/* ---- Partage ---- */}
          {!interne && (
            <div className="mt-5 rounded-[0.9rem] border border-[#E8D8C0] bg-[#FFFCF6] p-5">
              <h2 className="titre text-lg font-bold text-[#421B10]">
                Partager l&apos;événement
              </h2>
              <div className="mt-4">
                <PartageEvenement titre={event.title} accent={accent} />
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* ============ APPEL FINAL ============ */}
      {!interne && (
        <section className="px-6 pb-14 pt-12 sm:px-10">
          <div
            className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-[1rem] px-6 py-8 sm:px-10"
            style={{
              backgroundImage: `linear-gradient(90deg, ${accent}, ${eclaircir(accent, 0.12)})`,
            }}
          >
            <div
              className="pointer-events-none absolute -bottom-6 -left-8 w-40 opacity-90 sm:w-52"
              aria-hidden="true"
            >
              <Image
                src="/images/membre/ornements/feuillage-orange.webp"
                alt=""
                width={635}
                height={376}
                className="h-auto w-full"
              />
            </div>

            <div className="relative flex flex-col items-center gap-6 text-center sm:px-28 lg:flex-row lg:justify-between lg:px-36 lg:text-left">
              <div>
                <h2 className="titre text-2xl font-bold leading-tight text-white sm:text-[1.9rem]">
                  Vivez l&apos;expérience {event.title} !
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-white/85">
                  Rejoignez-nous pour célébrer nos cultures et nos héritages.
                </p>
              </div>

              <a
                href={inscriptionsOuvertes ? event.paymentUrl : "#alerte"}
                {...(inscriptionsOuvertes
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold transition hover:bg-[#FFF3E2]"
                style={{ color: accent }}
              >
                {inscriptionsOuvertes ? (
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Bell className="h-4 w-4" aria-hidden="true" />
                )}
                {inscriptionsOuvertes
                  ? "S'inscrire"
                  : "Être informé de l'ouverture"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Une réunion interne se termine par un rappel sobre. */}
      {interne && (
        <section className="px-6 pb-14 pt-12 sm:px-10">
          <div className="mx-auto flex w-full max-w-6xl items-start gap-3 rounded-[0.9rem] border border-[#DFCFB9] bg-[#FDF3DE] p-5">
            <Info
              className="mt-0.5 h-5 w-5 shrink-0"
              style={{ color: accent }}
              aria-hidden="true"
            />
            <p className="text-[13px] leading-relaxed text-vwa-dark/80">
              Ce rendez-vous relève du fonctionnement interne de
              l&apos;association : il n&apos;est pas ouvert aux inscriptions.
              Les membres sont informés directement.{" "}
              <Link href="/contact" className="font-semibold underline">
                Nous écrire
              </Link>
              .
            </p>
          </div>
        </section>
      )}

      {/* Pas de lien de retour caché ici : au clavier, il recevait le
          focus sans rien montrer à l'écran. Le fil d'Ariane en haut
          de page remplit déjà ce rôle, et il est visible. */}
    </div>
  );
}
