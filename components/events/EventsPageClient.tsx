"use client";

// components/events/EventsPageClient.tsx
// =========================================================
// Programmation publique — présentation.
//
// Le calcul des listes (à venir / passés) et tout le balisage
// Schema.org restent dans app/evenements/page.tsx, côté serveur :
// un robot lit la page sans filtre actif, et la sortie ne doit pas
// dépendre d'un état d'interface.
//
// Ce composant ne porte que l'affichage et le filtrage. Les quatre
// filtres sont alimentés par des champs qui existent déjà en base —
// `category`, `startDate`, `location` et `tag` — sans ajout de
// données : « Public » s'appuie sur `tag`, dont les valeurs sont
// précisément des publics (Grand public, Seniors & PMR, Jeunesse
// 12–25 ans…).
// =========================================================

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  HeartHandshake,
  Info,
  Landmark,
  Layers,
  Leaf,
  MapPin,
  Music,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Users,
  Utensils,
} from "lucide-react";
import type { ReactNode } from "react";
import type { PublicEvent } from "@/lib/events-repository";
import NewsletterForm from "@/components/forms/NewsletterForm";
import {
  EVENT_CARD_PHOTOS,
  MONTH_NAMES,
  categoryColor,
  eventMonthIndex,
} from "@/components/events/constants/eventPresentation";

// ==================== ICÔNES DE CATÉGORIE ====================
// Le pack fournit ces pictogrammes en SVG, mais ce sont des icônes
// lucide redessinées, et le site utilise déjà lucide-react sur les
// pages publiques. On garde la bibliothèque : huit requêtes de moins
// et une seule convention d'icônes dans le code.
const CATEGORY_ICONS: Record<string, ReactNode> = {
  "Soirée culturelle": <Music className="h-3.5 w-3.5" />,
  "Soirée dansante": <Star className="h-3.5 w-3.5" />,
  Atelier: <Sparkles className="h-3.5 w-3.5" />,
  "Atelier mémoire": <BookOpen className="h-3.5 w-3.5" />,
  "Journée culturelle": <Utensils className="h-3.5 w-3.5" />,
  Exposition: <Landmark className="h-3.5 w-3.5" />,
  "Vie associative": <Users className="h-3.5 w-3.5" />,
};

const DOMAINES = [
  { icon: Calendar, label: "Événements culturels\net artistiques" },
  { icon: Users, label: "Transmission\net rencontres" },
  { icon: Leaf, label: "Patrimoine\net mémoire" },
  { icon: Utensils, label: "Gastronomie\net savoir-faire" },
  { icon: HeartHandshake, label: "Actions\nintergénérationnelles" },
];

const ENGAGEMENTS = [
  {
    href: "/devenir-membre",
    title: "Devenir adhérent",
    text: "Soutenez nos événements et la vie de l'association.",
    color: "#C44B34",
    icon: Users,
  },
  {
    href: "/devenir-membre#benevolat",
    title: "Devenir bénévole",
    text: "Participez à l'organisation de nos événements.",
    color: "#4B7A3D",
    icon: HeartHandshake,
  },
  {
    href: "/partenaires-mecenes",
    title: "Devenir partenaire",
    text: "Associez votre structure à nos projets culturels.",
    color: "#C78C3B",
    icon: Sparkles,
  },
  {
    href: "#newsletter",
    title: "Recevoir les prochaines dates",
    text: "Soyez informé en priorité de l'ouverture des inscriptions.",
    color: "#1D5B6B",
    icon: Calendar,
  },
];

// ==================== FILTRE DÉROULANT ====================
/**
 * Menu déroulant natif habillé en pilule.
 *
 * Un <select> plutôt qu'un menu reconstruit : la navigation au
 * clavier, la recherche à la frappe et le sélecteur natif des
 * mobiles fonctionnent sans code supplémentaire.
 */
function FilterSelect({
  icon: Icon,
  label,
  value,
  width,
  options,
  onChange,
}: {
  icon: typeof Layers;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  /** Largeur du <select>. Sans contrainte, un menu natif prend la
      largeur de sa plus longue option : la pilule « Lieu » occupait
      à elle seule la moitié de la ligne. */
  width: string;
}) {
  const active = value !== "";

  return (
    <div
      className={`relative inline-flex items-center gap-2 rounded-full border px-4 py-2.5 transition ${
        active
          ? "border-vwa-accent/60 bg-vwa-accent/10"
          : "border-vwa-dark/12 bg-white"
      }`}
    >
      <Icon
        className={`h-4 w-4 shrink-0 ${active ? "text-vwa-accent" : "text-vwa-dark/45"}`}
        aria-hidden="true"
      />
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        style={{ width }}
        className="peer cursor-pointer appearance-none overflow-hidden text-ellipsis whitespace-nowrap bg-transparent pr-5 text-sm font-medium text-vwa-dark outline-none focus-visible:ring-2 focus-visible:ring-vwa-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
      >
        <option value="">{label}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 h-4 w-4 text-vwa-dark/35"
        aria-hidden="true"
      />
    </div>
  );
}

// ==================== CARTE ====================
function EventCard({ event }: { event: PublicEvent }) {
  const color = categoryColor(event.category);
  const photo = EVENT_CARD_PHOTOS[event.slug];
  const icon = event.category ? CATEGORY_ICONS[event.category] : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-vwa-dark/8 bg-white shadow-[0_10px_30px_rgba(28,22,18,0.07)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(28,22,18,0.13)]">
      <div className="relative aspect-[16/10] overflow-hidden">
        {photo ? (
          <Image
            src={photo}
            alt=""
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover object-center transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          /* Sans photo paysage dédiée, on n'affiche pas l'affiche de
             la fiche : elle est au format portrait et chargée de
             texte, donc illisible une fois recadrée en vignette. Un
             aplat aux couleurs de la catégorie vaut mieux qu'un
             visuel tronqué. */
          <div
            className="flex h-full w-full items-center justify-center"
            style={{ backgroundColor: `${color}1A` }}
            aria-hidden="true"
          >
            <span
              className="flex h-14 w-14 items-center justify-center rounded-full text-white [&_svg]:h-6 [&_svg]:w-6"
              style={{ backgroundColor: color }}
            >
              {icon ?? <Sparkles className="h-6 w-6" />}
            </span>
          </div>
        )}
        {event.category && (
          <span
            className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm"
            style={{ backgroundColor: color }}
          >
            {CATEGORY_ICONS[event.category] ?? (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {event.category}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <h3 className="titre text-[1.35rem] font-bold leading-tight text-[#7E3214]">
          {event.title}
        </h3>

        {event.shortDescription && (
          <p className="mt-2 text-sm leading-relaxed text-vwa-dark/70">
            {event.shortDescription}
          </p>
        )}

        {/* Date puis bouton l'un sous l'autre : côte à côte, dans une
            carte de 265 px, « Prévu en février 2027 » se brisait sur
            trois lignes. Le libellé dit déjà « Prévu », la mention
            « à confirmer » du bandeau n'est pas répétée ici. */}
        <div className="mt-auto pt-5">
          <p className="flex items-center gap-2 text-xs font-semibold text-vwa-dark">
            <Calendar
              className="h-4 w-4 shrink-0 text-vwa-accent"
              aria-hidden="true"
            />
            {event.date}
          </p>

          <Link
            href={`/evenements/${event.slug}`}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-vwa-accent/45 px-3.5 py-2 text-xs font-semibold text-[#A8661F] transition hover:bg-vwa-accent hover:text-white"
          >
            En savoir plus
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

// ==================== PAGE ====================
export default function EventsPageClient({
  upcomingEvents,
  pastEvents,
}: {
  upcomingEvents: PublicEvent[];
  pastEvents: PublicEvent[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [month, setMonth] = useState("");
  const [place, setPlace] = useState("");
  const [audience, setAudience] = useState("");

  // Les listes de choix sont tirées des événements affichés : aucune
  // option ne peut donc aboutir à un résultat vide.
  const facets = useMemo(() => {
    const unique = (values: (string | undefined)[]) =>
      Array.from(new Set(values.filter((v): v is string => Boolean(v)))).sort(
        (a, b) => a.localeCompare(b, "fr"),
      );

    const months = Array.from(
      new Set(
        upcomingEvents
          .map((event) => eventMonthIndex(event.startDate))
          .filter((index): index is number => index !== null),
      ),
    ).sort((a, b) => a - b);

    return {
      categories: unique(upcomingEvents.map((event) => event.category)),
      places: unique(upcomingEvents.map((event) => event.location)),
      audiences: unique(upcomingEvents.map((event) => event.tag)),
      months,
    };
  }, [upcomingEvents]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return upcomingEvents.filter((event) => {
      if (category && event.category !== category) return false;
      if (place && event.location !== place) return false;
      if (audience && event.tag !== audience) return false;
      if (month !== "" && String(eventMonthIndex(event.startDate)) !== month) {
        return false;
      }
      if (!needle) return true;

      return [
        event.title,
        event.category,
        event.tag,
        event.location,
        event.date,
        event.shortDescription,
        event.description,
      ]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(needle));
    });
  }, [upcomingEvents, query, category, month, place, audience]);

  const hasFilters =
    query !== "" ||
    category !== "" ||
    month !== "" ||
    place !== "" ||
    audience !== "";

  const reset = () => {
    setQuery("");
    setCategory("");
    setMonth("");
    setPlace("");
    setAudience("");
  };

  return (
    <div className="relative ml-[calc(50%-50vw)] mr-[calc(50%-50vw)] -mt-6 mb-[-5rem] overflow-hidden">
      {/* ============ HERO ============ */}
      <section className="relative isolate overflow-hidden bg-[#7E3214]">
        <div className="absolute inset-y-0 left-0 z-10 w-10 opacity-90 sm:w-14">
          <Image
            src="/images/evenements/ornements/motif-vertical.webp"
            alt=""
            fill
            sizes="56px"
            className="object-cover"
          />
        </div>

        {/* La photo occupe la moitié droite sur grand écran et tout le
            fond sur mobile, où le dégradé assure la lisibilité. */}
        <div className="absolute inset-0 lg:left-[44%]">
          <Image
            src="/images/evenements/images/hero.webp"
            alt="Danseuse en costume créole et musiciens lors d'un événement de l'association"
            fill
            priority
            sizes="(min-width: 1024px) 56vw, 100vw"
            className="object-cover object-[55%_top]"
          />
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#7E3214] via-[#7E3214]/92 to-[#7E3214]/25 lg:to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-20 mx-auto w-full max-w-6xl px-6 py-16 sm:px-10 sm:py-20 lg:py-24">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/75">
              Événements &amp; programmation culturelle
            </p>
            <h1 className="titre mt-4 text-4xl font-bold leading-[1.05] text-white sm:text-5xl lg:text-6xl">
              Nos événements
            </h1>
            <span className="mt-5 block h-1 w-16 rounded-full bg-vwa-accent" />
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-white/90">
              Des rencontres, des ateliers, des spectacles et des temps de
              partage pour faire vivre les cultures africaines, créoles et
              caribéennes à Tours.
            </p>
          </div>
        </div>

        {/* Courbe de liaison vers la bande claire. */}
        <svg
          className="absolute inset-x-0 bottom-[-1px] z-20 h-8 w-full text-[#FBF5EA] sm:h-12"
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 48h1440V12c-240 24-480 36-720 36S240 36 0 12v36z"
            fill="currentColor"
          />
        </svg>
      </section>

      {/* ============ DOMAINES ============ */}
      <section className="relative overflow-hidden bg-[#FBF5EA] py-7">
        <div className="pointer-events-none absolute -right-6 -top-4 hidden h-full w-72 opacity-90 lg:block">
          <Image
            src="/images/evenements/ornements/coucher-soleil.webp"
            alt=""
            fill
            sizes="288px"
            className="object-contain object-right"
          />
        </div>

        <ul className="relative mx-auto flex w-full max-w-6xl flex-wrap justify-center gap-x-8 gap-y-5 px-6 sm:px-10 lg:justify-start">
          {DOMAINES.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex items-center gap-2.5 text-[13px] leading-snug text-vwa-dark/80"
            >
              <Icon
                className="h-5 w-5 shrink-0 text-vwa-accent"
                aria-hidden="true"
              />
              <span className="whitespace-pre-line font-medium">{label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ============ PROGRAMMATION ============ */}
      <section className="relative px-6 pt-14 sm:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="titre text-3xl font-bold text-[#7E3214] sm:text-[2.6rem]">
                Programmation prévisionnelle 2027
              </h2>
              <span className="mt-4 block h-1 w-14 rounded-full bg-vwa-accent" />
              <p className="mt-5 text-[15px] leading-relaxed text-vwa-dark/75">
                Découvrez les événements et actions que nous préparons pour
                2027. Cette programmation valorise la diversité, la richesse et
                la vitalité des cultures antillaises, africaines et créoles.
              </p>
            </div>

            <aside className="flex max-w-md items-start gap-3 rounded-2xl border border-vwa-accent/30 bg-vwa-accent/8 px-5 py-4">
              <Info
                className="mt-0.5 h-5 w-5 shrink-0 text-vwa-accent"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-bold text-vwa-dark">
                  Événements prévisionnels
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-vwa-dark/72">
                  Les dates, lieux, tarifs et inscriptions restent à confirmer.
                  Ce programme est susceptible d&apos;évoluer.
                </p>
              </div>
            </aside>
          </div>

          {/* ============ RECHERCHE ============ */}
          <div className="mt-10">
            <label className="relative block">
              <span className="sr-only">
                Rechercher un événement, une thématique, un mot-clé
              </span>
              <Search
                className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-vwa-dark/35"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher un événement, une thématique, un mot-clé…"
                className="w-full rounded-full border border-vwa-dark/12 bg-white py-3.5 pl-13 pr-5 text-sm text-vwa-dark shadow-sm outline-none transition placeholder:text-vwa-dark/40 focus:border-vwa-accent/60 focus:ring-2 focus:ring-vwa-accent/25"
                style={{ paddingLeft: "3.25rem" }}
              />
            </label>
          </div>

          {/* ============ FILTRES ============ */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-vwa-dark/75">
              Filtrer par :
            </span>

            <FilterSelect
              icon={Layers}
              label="Catégorie"
              width="7.5rem"
              value={category}
              onChange={setCategory}
              options={facets.categories.map((value) => ({
                value,
                label: value,
              }))}
            />
            <FilterSelect
              icon={Calendar}
              label="Mois"
              width="5.5rem"
              value={month}
              onChange={setMonth}
              options={facets.months.map((index) => ({
                value: String(index),
                label:
                  MONTH_NAMES[index].charAt(0).toUpperCase() +
                  MONTH_NAMES[index].slice(1),
              }))}
            />
            <FilterSelect
              icon={MapPin}
              label="Lieu"
              width="5.5rem"
              value={place}
              onChange={setPlace}
              options={facets.places.map((value) => ({
                value,
                label: value.replace(/,\s*Tours$/i, ""),
              }))}
            />
            <FilterSelect
              icon={Users}
              label="Public"
              width="6rem"
              value={audience}
              onChange={setAudience}
              options={facets.audiences.map((value) => ({
                value,
                label: value,
              }))}
            />

            <button
              type="button"
              onClick={reset}
              disabled={!hasFilters}
              className="ml-auto inline-flex items-center gap-2 rounded-full border border-vwa-dark/12 bg-white px-4 py-2.5 text-sm font-medium text-vwa-dark/75 transition enabled:hover:border-vwa-accent/50 enabled:hover:text-vwa-dark disabled:cursor-default disabled:opacity-45"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Réinitialiser les filtres
            </button>
          </div>

          {/* ============ GRILLE ============ */}
          <p className="mt-6 text-sm text-vwa-dark/60" aria-live="polite">
            {filtered.length === upcomingEvents.length
              ? `${upcomingEvents.length} événements au programme`
              : `${filtered.length} événement${filtered.length > 1 ? "s" : ""} sur ${upcomingEvents.length}`}
          </p>

          {filtered.length > 0 ? (
            <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((event) => (
                <EventCard key={event.slug} event={event} />
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-vwa-dark/15 bg-white/70 px-6 py-14 text-center">
              <p className="text-base font-semibold text-vwa-dark">
                Aucun événement ne correspond à cette recherche.
              </p>
              <p className="mt-2 text-sm text-vwa-dark/65">
                Essayez avec moins de filtres, ou repartez de la programmation
                complète.
              </p>
              <button
                type="button"
                onClick={reset}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-vwa-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A8661F]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Réinitialiser les filtres
              </button>
            </div>
          )}

          {/* ============ ÉVÉNEMENTS PASSÉS ============ */}
          {pastEvents.length > 0 && (
            <div className="mt-16">
              <h2 className="titre text-2xl font-bold text-[#7E3214]">
                Événements passés
              </h2>
              <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {pastEvents.map((event) => (
                  <EventCard key={event.slug} event={event} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ============ NEWSLETTER ============ */}
      <section
        id="newsletter"
        className="relative scroll-mt-24 px-6 pt-16 sm:px-10"
      >
        {/* Les ornements débordent volontairement du cadre : placés à
            l'intérieur, ils passaient derrière la carte blanche du
            formulaire et n'en dépassaient qu'un morceau. */}
        <div className="relative mx-auto w-full max-w-5xl">
          <div className="pointer-events-none absolute -bottom-8 -left-14 hidden h-36 w-36 opacity-85 lg:block">
            <Image
              src="/images/evenements/ornements/hibiscus.webp"
              alt=""
              fill
              sizes="144px"
              className="object-contain object-bottom"
            />
          </div>
          <div className="pointer-events-none absolute -right-14 -top-10 hidden h-32 w-32 opacity-80 lg:block">
            <Image
              src="/images/evenements/ornements/palme-verte.webp"
              alt=""
              fill
              sizes="128px"
              className="object-contain object-top"
            />
          </div>
          <div className="relative">
            <NewsletterForm />
          </div>
        </div>
      </section>

      {/* ============ ENGAGEMENTS ============ */}
      <section className="px-6 pt-14 sm:px-10">
        <div className="mx-auto grid w-full max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ENGAGEMENTS.map(({ href, title, text, color, icon: Icon }) => (
            <Link
              key={title}
              href={href}
              className="group flex flex-col justify-between rounded-2xl px-5 py-5 text-white shadow-[0_12px_30px_rgba(28,22,18,0.12)] transition duration-300 hover:-translate-y-1"
              style={{ backgroundColor: color }}
            >
              <div>
                <Icon className="h-6 w-6 text-white/90" aria-hidden="true" />
                <p className="titre mt-3 text-lg font-bold leading-snug">
                  {title}
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-white/85">
                  {text}
                </p>
              </div>
              <span className="mt-5 flex h-7 w-7 items-center justify-center self-end rounded-full bg-white/22 transition group-hover:bg-white/35">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
