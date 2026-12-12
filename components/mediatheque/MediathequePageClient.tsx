"use client";

// components/mediatheque/MediathequePageClient.tsx
// =========================================================
// Médiathèque — présentation.
//
// La médiathèque est vide à ce jour (voir mediathequeData.ts). La
// page assume ce vide plutôt que de le masquer : les univers et les
// collections affichent des états « à venir », et les visuels du
// pack sont présentés comme des illustrations, jamais comme des
// archives de l'association.
//
// Trois éléments de la maquette sont donc volontairement absents,
// sur consigne du README du pack : la durée des vidéos, le bouton de
// lecture actif et le compteur de médias par collection. Ils seront
// branchés le jour où un média réel sera publié.
// =========================================================

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CalendarClock,
  Grid3x3,
  HeartHandshake,
  ImageOff,
  Info,
  RotateCcw,
  Search,
  Sparkles,
  Upload,
  Users,
} from "lucide-react";
import type { PublicEvent } from "@/lib/events-repository";
import NewsletterForm from "@/components/forms/NewsletterForm";
import {
  COLLECTION_PHOTOS,
  HERO_IMAGES,
  MENTION_ILLUSTRATIF,
  MOSAIQUE,
  PATRIMOINE_THEMES,
  UNIVERS,
  type UniversId,
} from "@/components/mediatheque/mediathequeData";

const ENGAGEMENTS = [
  {
    href: "/devenir-membre",
    title: "Devenir adhérent",
    text: "Soutenez nos actions.",
    color: "#B64B08",
    icon: Users,
  },
  {
    href: "/devenir-membre#benevolat",
    title: "Devenir bénévole",
    text: "Participez à nos projets.",
    color: "#586F25",
    icon: HeartHandshake,
  },
  {
    href: "/partenaires-mecenes",
    title: "Devenir partenaire",
    text: "Associez votre structure.",
    color: "#DB9509",
    icon: Sparkles,
  },
  {
    href: "/don",
    title: "Faire un don",
    text: "Contribuez à nos initiatives.",
    color: "#176B67",
    icon: HeartHandshake,
  },
];

/** Étiquette discrète rappelant qu'un visuel n'est pas une archive. */
function BadgeIllustratif({ className = "" }: { className?: string }) {
  return (
    <span
      className={`pointer-events-none inline-flex items-center gap-1 rounded-full bg-[#082D43]/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-white/90 backdrop-blur-sm ${className}`}
    >
      {MENTION_ILLUSTRATIF}
    </span>
  );
}

export default function MediathequePageClient({
  collections,
}: {
  collections: PublicEvent[];
}) {
  const [univers, setUnivers] = useState<UniversId | "">("");
  const [query, setQuery] = useState("");

  const universActif = UNIVERS.find((u) => u.id === univers) ?? null;

  // Aucun média publié : la recherche et les filtres fonctionnent,
  // mais ils ne peuvent encore rien renvoyer. Plutôt que de masquer
  // les commandes, on explique pourquoi le résultat est vide.
  const resultats = useMemo(() => [], []);
  const filtresActifs = univers !== "" || query.trim() !== "";

  const reset = () => {
    setUnivers("");
    setQuery("");
  };

  return (
    <div className="relative ml-[calc(50%-50vw)] mr-[calc(50%-50vw)] -mt-6 mb-[-5rem] overflow-hidden">
      {/* ============ HERO ============ */}
      <section className="relative isolate overflow-hidden bg-[#082D43]">
        <div className="absolute inset-y-0 left-0 z-20 w-9 opacity-90 sm:w-12">
          <Image
            src="/images/mediatheque/ornements/motif-vertical.webp"
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>

        {/* Les trois photos du pack sont assemblées en diagonale, comme
            le demande son README — le découpage est fait ici en CSS. */}
        <div className="absolute inset-0 hidden lg:flex">
          {HERO_IMAGES.map((img, i) => (
            <div
              key={img.src}
              className="relative h-full flex-1"
              style={{
                clipPath:
                  i === 0
                    ? "polygon(14% 0, 100% 0, 86% 100%, 0% 100%)"
                    : i === 1
                      ? "polygon(14% 0, 100% 0, 86% 100%, 0% 100%)"
                      : "polygon(14% 0, 100% 0, 100% 100%, 0% 100%)",
                marginLeft: i === 0 ? "0" : "-3%",
              }}
            >
              <Image
                src={img.src}
                alt={i === 0 ? img.alt : ""}
                fill
                priority={i === 0}
                sizes="33vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 lg:hidden">
          <Image
            src={HERO_IMAGES[0].src}
            alt={HERO_IMAGES[0].alt}
            fill
            priority
            sizes="(min-width: 1024px) 1px, 100vw"
            className="object-cover object-[60%_top]"
          />
        </div>

        <div
          className="absolute inset-0 bg-gradient-to-r from-[#082D43] via-[#082D43]/92 to-[#082D43]/35 lg:via-[#082D43]/85 lg:to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-20 mx-auto w-full max-w-6xl px-7 py-14 sm:px-12 sm:py-18 lg:py-20">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DB9509]">
              Vwa Kiltirèl — Mémoire &amp; patrimoine
            </p>
            <h1 className="titre mt-4 text-4xl font-bold leading-[1.05] text-white sm:text-5xl">
              Nos cultures en images.
            </h1>
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-white/85">
              Des histoires, des visages, des traditions et des instants
              précieux. Découvrez la richesse de nos héritages et partagez avec
              nous une mémoire vivante des cultures africaines, antillaises et
              créoles.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#collections"
                className="inline-flex items-center gap-2 rounded-full bg-[#176B67] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#135956]"
              >
                Explorer la médiathèque
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/evenements"
                className="inline-flex items-center gap-2 rounded-full border border-white/35 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Découvrir nos événements
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============ UNIVERS ============ */}
      <section className="px-6 pt-12 sm:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="titre text-3xl font-bold text-[#B64B08] sm:text-[2.2rem]">
                Les six univers de la médiathèque
              </h2>
              <span className="mt-3 block h-1 w-14 rounded-full bg-[#DB9509]" />
            </div>
            <p className="max-w-md text-sm leading-relaxed text-vwa-dark/70">
              Explorez nos collections thématiques et plongez au cœur des
              cultures afro-caribéennes à travers des images, des vidéos, des
              récits et des ressources.
            </p>
          </div>

          <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {UNIVERS.map((u) => {
              const actif = univers === u.id;
              return (
                <li key={u.id}>
                  <button
                    type="button"
                    onClick={() => setUnivers(actif ? "" : u.id)}
                    aria-pressed={actif}
                    className={`group flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-white text-left transition duration-300 hover:-translate-y-1 ${
                      actif
                        ? "border-[#B64B08] shadow-[0_14px_34px_rgba(182,75,8,0.2)]"
                        : "border-vwa-dark/8 shadow-[0_8px_24px_rgba(28,22,18,0.07)]"
                    }`}
                  >
                    <span className="relative block aspect-[16/9] overflow-hidden">
                      <Image
                        src={u.image}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 16vw, (min-width: 640px) 45vw, 90vw"
                        style={u.cadrage ? { objectPosition: u.cadrage } : undefined}
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    </span>
                    <span className="flex flex-1 flex-col px-3.5 pb-4 pt-3">
                      <span className="flex items-center gap-2">
                        <u.icon
                          className="h-4 w-4 shrink-0 text-[#B64B08]"
                          aria-hidden="true"
                        />
                        <span className="titre text-[15px] font-bold leading-tight text-vwa-dark">
                          {u.label}
                        </span>
                      </span>
                      <span className="mt-1.5 text-xs leading-relaxed text-vwa-dark/65">
                        {u.description}
                      </span>
                      {!u.disponible && (
                        <span className="mt-2.5 inline-flex w-fit items-center gap-1 rounded-full bg-vwa-dark/5 px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-vwa-dark/55">
                          À venir
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ============ MÉDIA À LA UNE ============ */}
      <section className="px-6 pt-14 sm:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="relative overflow-hidden rounded-3xl border border-vwa-dark/8 bg-white shadow-[0_14px_40px_rgba(28,22,18,0.08)]">
            {/* En bas à gauche, dans la respiration de la première
                colonne : à droite la fleur mordait sur le titre puis
                sur la note, les deux seuls endroits chargés en texte. */}
            <div className="pointer-events-none absolute -bottom-8 -left-7 z-0 hidden h-32 w-32 opacity-70 lg:block">
              <Image
                src="/images/mediatheque/ornements/hibiscus.webp"
                alt=""
                fill
                sizes="128px"
                className="object-contain"
              />
            </div>

            <div className="relative z-10 grid gap-0 lg:grid-cols-[1fr_1.15fr_1fr]">
              <div className="flex flex-col justify-center px-7 py-7">
                <h2 className="titre text-2xl font-bold text-[#B64B08]">
                  Média à la une
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-vwa-dark/70">
                  Un regard sur nos cultures à travers une image, une vidéo ou
                  une histoire inspirante.
                </p>
              </div>

              {/* Couverture seule : ni durée, ni bouton de lecture, ni
                  téléchargement tant qu'aucune vidéo n'est publiée. */}
              <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-[260px]">
                <Image
                  src="/images/mediatheque/medias/danses-heritages-creoles.webp"
                  alt="Danseuse en costume créole, bras ouverts"
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover"
                />
                <BadgeIllustratif className="absolute bottom-3 left-3" />
              </div>

              <div className="flex flex-col justify-center px-7 py-7">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#176B67]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#176B67]">
                  Vidéo — culture vivante
                </span>
                <h3 className="titre mt-3 text-xl font-bold text-vwa-dark">
                  Danses et héritages créoles
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-vwa-dark/70">
                  Un voyage au cœur des rythmes, des gestes et des traditions
                  qui font vivre nos cultures.
                </p>
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-vwa-dark/4 px-3 py-2.5 text-xs leading-relaxed text-vwa-dark/65">
                  <CalendarClock
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#DB9509]"
                    aria-hidden="true"
                  />
                  La vidéo sera mise en ligne après le tournage, lors des
                  premiers temps forts de 2027.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ RECHERCHE ============ */}
      <section id="collections" className="scroll-mt-24 px-6 pt-14 sm:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="titre text-3xl font-bold text-[#B64B08] sm:text-[2.2rem]">
                Explorer nos collections
              </h2>
              <p className="mt-3 flex items-center gap-2 text-sm text-vwa-dark/70">
                <span className="h-px w-7 bg-[#DB9509]" aria-hidden="true" />
                Trouvez rapidement un média, une collection ou un thème culturel.
              </p>
            </div>

            <label className="relative block w-full lg:max-w-md">
              <span className="sr-only">
                Rechercher un média, un événement, un thème
              </span>
              <Search
                className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-vwa-dark/35"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher un média, un événement, un thème…"
                style={{ paddingLeft: "3.25rem" }}
                className="w-full rounded-full border border-vwa-dark/12 bg-white py-3 pr-5 text-sm text-vwa-dark shadow-sm outline-none transition placeholder:text-vwa-dark/40 focus:border-[#DB9509]/70 focus:ring-2 focus:ring-[#DB9509]/25"
              />
            </label>
          </div>

          {/* Filtres : les mêmes univers, sous forme de pastilles. */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setUnivers("")}
              aria-pressed={univers === ""}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition ${
                univers === ""
                  ? "bg-[#B64B08] text-white"
                  : "border border-vwa-dark/12 bg-white text-vwa-dark/75 hover:border-[#B64B08]/40"
              }`}
            >
              <Grid3x3 className="h-4 w-4" aria-hidden="true" />
              Tous les médias
            </button>

            {UNIVERS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setUnivers(univers === u.id ? "" : u.id)}
                aria-pressed={univers === u.id}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition ${
                  univers === u.id
                    ? "bg-[#B64B08] text-white"
                    : "border border-vwa-dark/12 bg-white text-vwa-dark/75 hover:border-[#B64B08]/40"
                }`}
              >
                <u.icon className="h-4 w-4" aria-hidden="true" />
                {u.label}
              </button>
            ))}

            <button
              type="button"
              onClick={reset}
              disabled={!filtresActifs}
              className="ml-auto inline-flex items-center gap-2 rounded-full border border-vwa-dark/12 bg-white px-4 py-2.5 text-sm font-medium text-vwa-dark/75 transition enabled:hover:border-[#B64B08]/40 disabled:cursor-default disabled:opacity-45"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Réinitialiser
            </button>
          </div>

          {/* ============ RÉSULTATS ============ */}
          <div className="mt-8">
            <h3 className="titre text-2xl font-bold text-[#B64B08]">
              Galeries et collections
            </h3>
            <p className="mt-2 text-sm text-vwa-dark/70">
              Découvrez nos premières collections thématiques et laissez-vous
              inspirer par la richesse de nos cultures.
            </p>

            {resultats.length === 0 && (
              <div className="mt-6 overflow-hidden rounded-3xl border border-vwa-dark/8 bg-white shadow-[0_10px_30px_rgba(28,22,18,0.06)]">
                <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#176B67]/10">
                    <ImageOff
                      className="h-6 w-6 text-[#176B67]"
                      aria-hidden="true"
                    />
                  </span>
                  <p className="titre text-lg font-bold text-vwa-dark">
                    {universActif
                      ? `Aucun média dans « ${universActif.label} » pour l'instant`
                      : "La médiathèque n'est pas encore alimentée"}
                  </p>
                  <p className="max-w-xl text-sm leading-relaxed text-vwa-dark/65">
                    Les photos, vidéos et documents seront publiés au fil de la
                    programmation 2027, après chaque rencontre, atelier ou
                    soirée.
                  </p>
                  <Link
                    href="/evenements"
                    className="mt-1 inline-flex items-center gap-2 rounded-full bg-[#176B67] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#135956]"
                  >
                    Voir la programmation 2027
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>

                {/* Aperçu : ce que contiendra la médiathèque. La bande
                    porte sa mention, ces images n'étant pas des
                    archives de l'association. */}
                <div className="border-t border-vwa-dark/8 bg-vwa-dark/[0.02] px-5 py-5">
                  <p className="mb-3 flex items-center gap-2 text-xs font-medium text-vwa-dark/60">
                    <Info
                      className="h-3.5 w-3.5 text-[#DB9509]"
                      aria-hidden="true"
                    />
                    Aperçu de l&apos;univers visuel — images d&apos;illustration,
                    et non des archives de l&apos;association.
                  </p>
                  <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {MOSAIQUE.map((m) => (
                      <li
                        key={m.src}
                        className="relative aspect-[4/3] overflow-hidden rounded-xl"
                      >
                        <Image
                          src={m.src}
                          alt={m.alt}
                          fill
                          sizes="(min-width: 640px) 22vw, 45vw"
                          className="object-cover"
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* ============ COLLECTIONS À VENIR ============ */}
          {collections.length > 0 && (
            <div className="mt-14">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h3 className="titre text-2xl font-bold text-[#B64B08]">
                    Nos événements en images
                  </h3>
                  <p className="mt-2 text-sm text-vwa-dark/70">
                    Retrouvez ici les futures collections liées à notre
                    programmation culturelle 2027.
                  </p>
                </div>
                <Link
                  href="/evenements"
                  className="inline-flex items-center gap-2 rounded-full border border-[#DB9509]/50 px-4 py-2.5 text-sm font-semibold text-[#A8661F] transition hover:bg-[#DB9509] hover:text-white"
                >
                  Voir tous les événements
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {collections.map((event) => (
                  <li key={event.slug}>
                    <Link
                      href={`/evenements/${event.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-vwa-dark/8 bg-white shadow-[0_8px_24px_rgba(28,22,18,0.07)] transition duration-300 hover:-translate-y-1"
                    >
                      <span className="relative block aspect-[4/3] overflow-hidden">
                        <Image
                          src={
                            COLLECTION_PHOTOS[event.slug] ?? event.image
                          }
                          alt=""
                          fill
                          sizes="(min-width: 1280px) 16vw, (min-width: 640px) 45vw, 90vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      </span>
                      <span className="flex flex-1 flex-col px-3.5 pb-4 pt-3">
                        <span className="titre text-[15px] font-bold leading-tight text-[#7E3214]">
                          {event.title}
                        </span>
                        <span className="mt-2.5 inline-flex w-fit items-center gap-1.5 rounded-full border border-[#DB9509]/40 px-2.5 py-1 text-[10px] font-medium text-vwa-dark/65">
                          <Calendar
                            className="h-3 w-3 text-[#DB9509]"
                            aria-hidden="true"
                          />
                          Collection à venir
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* ============ PATRIMOINE ============ */}
      <section className="relative px-6 pt-14 sm:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="relative overflow-hidden rounded-3xl border border-vwa-dark/8 bg-white px-7 py-7 shadow-[0_10px_30px_rgba(28,22,18,0.06)]">
            {/* Côté droit : à gauche, la palme recouvrait le titre. */}
            <div className="pointer-events-none absolute -right-7 -top-7 z-0 hidden h-32 w-32 opacity-65 lg:block">
              <Image
                src="/images/mediatheque/ornements/palme-01.webp"
                alt=""
                fill
                sizes="128px"
                className="object-contain"
              />
            </div>

            <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center">
              <div className="lg:w-64 lg:shrink-0">
                <h2 className="titre text-2xl font-bold leading-tight text-[#B64B08]">
                  Patrimoine &amp;<br />
                  mémoire vivante
                </h2>
                <span className="mt-3 block h-1 w-12 rounded-full bg-[#DB9509]" />
              </div>

              <ul className="flex flex-1 flex-wrap gap-x-7 gap-y-4">
                {PATRIMOINE_THEMES.map((theme) => (
                  <li
                    key={theme}
                    className="flex items-center gap-2.5 text-[13px] leading-snug text-vwa-dark/80"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#586F25]/10">
                      <Sparkles
                        className="h-4 w-4 text-[#586F25]"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="font-medium">{theme}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ============ CONTRIBUTION ============ */}
      <section className="px-6 pt-14 sm:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="relative isolate overflow-hidden rounded-3xl bg-[#6B2A10]">
            <div className="absolute inset-0 opacity-35">
              <Image
                src="/images/mediatheque/medias/contribution-memoire.webp"
                alt=""
                fill
                sizes="(min-width: 1152px) 1152px, 100vw"
                className="object-cover object-center"
              />
            </div>
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#5A2209] via-[#6B2A10]/90 to-[#6B2A10]/60"
              aria-hidden="true"
            />

            <div className="relative px-7 py-9 sm:px-12 sm:py-11">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DB9509]">
                Ensemble, préservons nos héritages
              </p>
              <h2 className="titre mt-3 max-w-2xl text-2xl font-bold leading-tight text-white sm:text-3xl">
                Votre histoire fait partie de notre mémoire.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85">
                Vous possédez des photographies anciennes, des souvenirs
                familiaux, des enregistrements, des récits ou des documents
                témoignant de nos cultures ? Contribuez à la mémoire collective
                de Vwa Kiltirèl.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/contact?sujet=mediatheque"
                  className="inline-flex items-center gap-2 rounded-full bg-[#DB9509] px-5 py-3 text-sm font-semibold text-[#3B1C06] transition hover:bg-[#c48408]"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Proposer une contribution
                </Link>
                <Link
                  href="/association"
                  className="inline-flex items-center gap-2 rounded-full border border-white/35 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  En savoir plus
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ NEWSLETTER ============ */}
      <section id="newsletter" className="scroll-mt-24 px-6 pt-14 sm:px-10">
        <div className="relative mx-auto w-full max-w-5xl">
          <div className="pointer-events-none absolute -bottom-8 -left-14 hidden h-36 w-36 opacity-80 lg:block">
            <Image
              src="/images/mediatheque/ornements/feuillage-orange.webp"
              alt=""
              fill
              sizes="144px"
              className="object-contain object-bottom"
            />
          </div>
          <div className="pointer-events-none absolute -right-14 -top-10 hidden h-32 w-32 opacity-75 lg:block">
            <Image
              src="/images/mediatheque/ornements/palme-02.webp"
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
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
            <h2 className="titre text-xl font-bold leading-tight text-[#B64B08] lg:w-56 lg:shrink-0">
              Soutenez la vie culturelle avec Vwa Kiltirèl.
            </h2>

            <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ENGAGEMENTS.map(({ href, title, text, color, icon: Icon }) => (
                <Link
                  key={title}
                  href={href}
                  className="group flex items-center gap-3 rounded-2xl px-4 py-4 text-white shadow-[0_10px_26px_rgba(28,22,18,0.12)] transition duration-300 hover:-translate-y-1"
                  style={{ backgroundColor: color }}
                >
                  <Icon
                    className="h-6 w-6 shrink-0 text-white/90"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="titre block text-sm font-bold leading-snug">
                      {title}
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-white/85">
                      {text}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
