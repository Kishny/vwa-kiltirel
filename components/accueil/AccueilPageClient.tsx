"use client";

// components/accueil/AccueilPageClient.tsx
// =========================================================
// Accueil — mise en page.
//
// Les sections suivent la maquette : héros, association, temps fort,
// prochains rendez-vous, valeurs, médiathèque, engagements,
// newsletter. Les dégradés et les couleurs sont ceux du pack
// (integration/accueil.css), convertis en classes du projet.
//
// Le temps fort et les quatre cartes arrivent en propriétés : ils
// sont calculés côté serveur depuis la base. Ce composant ne décide
// de rien, il affiche.
//
// Les sections sans fond propre laissent voir le filigrane du site :
// c'est voulu, ne pas leur ajouter de couleur opaque.
// =========================================================

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Images,
  Info,
  MapPin,
  Users,
} from "lucide-react";
import type { PublicEvent } from "@/lib/events-repository";
import {
  EVENT_CARD_PHOTOS,
  categoryColor,
} from "@/components/events/constants/eventPresentation";
import NewsletterForm from "@/components/forms/NewsletterForm";
import {
  APERCU_MEDIATHEQUE,
  ENGAGEMENTS,
  MENTION_ILLUSTRATIF,
  VALEURS,
} from "./accueilData";

/** Photo paysage de l'événement, avec repli sur son affiche. */
function photoEvenement(event: PublicEvent): string {
  return EVENT_CARD_PHOTOS[event.slug] ?? event.image;
}

/**
 * Horaire affiché à côté de la date.
 *
 * Tant que la programmation est prévisionnelle, le champ vaut
 * souvent « À confirmer » : l'écrire après la date donnerait
 * « Prévu en février 2027 — À confirmer », alors que l'encadré juste
 * en dessous le dit déjà. On ne montre donc l'heure que lorsqu'elle
 * en est une.
 */
function horaireAffichable(time?: string): string | null {
  if (!time) return null;
  return /confirmer|préciser|communiquer/i.test(time) ? null : time;
}

export default function AccueilPageClient({
  tempsFort,
  rendezVous,
}: {
  tempsFort: PublicEvent | null;
  rendezVous: PublicEvent[];
}) {
  return (
    <div className="relative ml-[calc(50%-50vw)] mr-[calc(50%-50vw)] -mt-6 mb-[-5rem] overflow-hidden">
      {/* ============ HÉROS ============ */}
      <section className="relative isolate overflow-hidden bg-[#24130B]">
        <div className="absolute inset-y-0 left-0 z-20 w-9 opacity-90 sm:w-12">
          <Image
            src="/images/accueil/ornements/frise-verticale.webp"
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>

        <div className="absolute inset-0">
          <Image
            src="/images/accueil/hero-accueil.webp"
            alt="Danseuses et musiciens lors d'un événement culturel de l'association"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[70%_center]"
          />
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#200D06]/95 via-[#200D06]/85 to-[#200D06]/50 lg:via-[#200D06]/70 lg:to-transparent"
          aria-hidden="true"
        />

        {/* La frise fait 36 px en mobile et 48 px au-delà : la marge
            gauche doit rester supérieure, sinon le texte passe
            dessous. */}
        <div className="relative z-20 mx-auto w-full max-w-6xl px-11 py-16 sm:px-14 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DB9509]">
              Association culturelle &amp; événementielle — Tours
            </p>

            {/* Le H1 reste le signal le plus fort envoyé à Google sur
                le sujet de la page : la phrase de la maquette porte le
                titre, la ligne suivante garde le nom, l'activité et la
                ville, comme dans la version précédente. */}
            <h1 className="titre mt-4 text-[2.1rem] font-bold leading-[1.06] text-white sm:text-5xl">
              Nos racines nous rassemblent.
              <br />
              Nos cultures nous font vibrer.
              <span className="mt-4 block text-base font-semibold leading-snug text-white/80 sm:text-lg">
                Vwa Kiltirèl — association culturelle afro-caribéenne à Tours
              </span>
            </h1>

            <span className="mt-6 block h-1 w-16 rounded-full bg-[#DB9509]" />

            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-white/85">
              Événements, ateliers et moments de partage autour des cultures
              afro-descendantes, créoles et caribéennes. Une association qui
              relie les générations, les quartiers et les publics.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/evenements"
                className="inline-flex items-center gap-2 rounded-full bg-[#B64B08] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#9b3f06]"
              >
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                Découvrir nos événements
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/devenir-membre"
                className="inline-flex items-center gap-2 rounded-full border border-white/35 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                Devenir membre
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============ ASSOCIATION ============ */}
      <section className="border-b border-vwa-dark/10 bg-[#FDF6EA] px-6 py-12 sm:px-10 sm:py-14">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] shadow-[0_18px_45px_rgba(28,22,18,0.18)]">
            <Image
              src="/images/accueil/transmission.webp"
              alt="Un aîné et un enfant partageant un moment de transmission"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B64B08]">
              L&apos;association
            </p>
            <h2 className="titre mt-4 text-3xl font-bold leading-tight text-[#421B10] sm:text-[2.4rem]">
              Faire vivre les cultures, les mémoires et les rencontres
            </h2>
            <span className="mt-4 block h-1 w-14 rounded-full bg-[#DB9509]" />
            <p className="mt-5 text-[15px] leading-relaxed text-vwa-dark/80">
              À Tours, Vwa Kiltirèl crée des espaces où les cultures
              afro-descendantes, créoles et caribéennes se transmettent, se
              célèbrent et se partagent : à travers l&apos;art, les événements
              et les liens humains.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-vwa-dark/80">
              L&apos;association est portée par un bureau bénévole et ouverte à
              toutes celles et ceux qui veulent y contribuer, quelle que soit
              leur origine.
            </p>

            <Link
              href="/association"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#421B10] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5b2715]"
            >
              Découvrir l&apos;association
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============ TEMPS FORT ============ */}
      {tempsFort && (
        <section className="px-6 pt-14 sm:px-10">
          <div className="mx-auto w-full max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B64B08]">
                  À la une
                </p>
                <h2 className="titre mt-3 text-3xl font-bold text-[#7E3214] sm:text-[2.4rem]">
                  Le prochain temps fort
                </h2>
              </div>
              <Link
                href="/evenements"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#176B67] transition hover:text-[#421B10]"
              >
                Toute la programmation
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <article className="mt-7 grid overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-[#602718] to-[#351008] text-[#FBF5EA] shadow-[0_22px_55px_rgba(28,22,18,0.25)] lg:grid-cols-2">
              <div className="relative min-h-[220px] lg:min-h-full">
                <Image
                  src={photoEvenement(tempsFort)}
                  alt={tempsFort.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              <div className="p-7 sm:p-10">
                <span
                  className="inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white"
                  style={{ backgroundColor: categoryColor(tempsFort.category) }}
                >
                  {tempsFort.category ?? "Événement"}
                </span>

                <h3 className="titre mt-4 text-2xl font-bold leading-tight sm:text-[2rem]">
                  {tempsFort.title}
                </h3>

                <ul className="mt-5 space-y-2 text-sm text-[#FBF5EA]/85">
                  <li className="flex items-start gap-2.5">
                    <CalendarDays
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#DB9509]"
                      aria-hidden="true"
                    />
                    <span>
                      {tempsFort.date}
                      {horaireAffichable(tempsFort.time)
                        ? ` — ${horaireAffichable(tempsFort.time)}`
                        : ""}
                    </span>
                  </li>
                  {/* Le lieu vient de la base : pas de « lieu à
                      confirmer » générique quand l'information existe. */}
                  <li className="flex items-start gap-2.5">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#DB9509]"
                      aria-hidden="true"
                    />
                    <span>{tempsFort.location}</span>
                  </li>
                </ul>

                {(tempsFort.shortDescription || tempsFort.description) && (
                  <p className="mt-5 text-[14.5px] leading-relaxed text-[#FBF5EA]/80">
                    {tempsFort.shortDescription ?? tempsFort.description}
                  </p>
                )}

                {tempsFort.isPreview && (
                  <p className="mt-5 flex items-start gap-2 rounded-xl bg-white/10 px-4 py-3 text-[12.5px] leading-relaxed text-[#FBF5EA]/85">
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#DB9509]"
                      aria-hidden="true"
                    />
                    <span>
                      Date, lieu et modalités prévisionnels : ils restent à
                      confirmer. Les inscriptions ne sont pas encore ouvertes.
                    </span>
                  </p>
                )}

                <Link
                  href={`/evenements/${tempsFort.slug}`}
                  className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#DB9509] px-5 py-3 text-sm font-bold text-[#281306] transition hover:bg-[#c38508]"
                >
                  Voir l&apos;événement
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          </div>
        </section>
      )}

      {/* ============ PROCHAINS RENDEZ-VOUS ============ */}
      {rendezVous.length > 0 && (
        <section className="px-6 pt-14 sm:px-10">
          <div className="mx-auto w-full max-w-6xl">
            <h2 className="titre text-3xl font-bold text-[#7E3214] sm:text-[2.4rem]">
              Prochains rendez-vous
            </h2>
            <span className="mt-4 block h-1 w-14 rounded-full bg-[#DB9509]" />
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-vwa-dark/75">
              La suite de la programmation prévisionnelle 2027. Dates, lieux et
              tarifs restent susceptibles d&apos;évoluer.
            </p>

            {/* Grille fixe de quatre colonnes, comme la maquette. */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {rendezVous.map((event) => (
                <Link
                  key={event.slug}
                  href={`/evenements/${event.slug}`}
                  className="group flex flex-col overflow-hidden rounded-[1rem] border border-[#E8DAC6] bg-[#FBF5EA] shadow-[0_2px_6px_rgba(66,27,16,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(66,27,16,0.16)]"
                >
                  <div className="relative aspect-[2.4/1]">
                    <Image
                      src={photoEvenement(event)}
                      alt={event.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <span
                      className="text-[10.5px] font-bold uppercase tracking-[0.14em]"
                      style={{ color: categoryColor(event.category) }}
                    >
                      {event.category ?? "Événement"}
                    </span>

                    <h3 className="titre mt-1.5 text-base font-bold leading-snug text-[#421B10]">
                      {event.title}
                    </h3>

                    <p className="mt-2 text-[12px] font-medium text-vwa-dark/70">
                      {event.date}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-snug text-vwa-dark/60">
                      {event.location}
                    </p>

                    <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[12.5px] font-semibold text-[#B64B08]">
                      En savoir plus
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ VALEURS ============ */}
      <section className="mt-14 border-y border-vwa-dark/10 bg-[#F5E6CD] px-6 py-12 sm:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="titre text-center text-3xl font-bold text-[#421B10] sm:text-[2.4rem]">
            Nos valeurs
          </h2>
          <span className="mx-auto mt-4 block h-1 w-14 rounded-full bg-[#B64B08]" />

          <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALEURS.map(({ titre, texte, couleur, icone: Icone }) => (
              <li
                key={titre}
                className="rounded-[1rem] border border-[#E2CFAE] bg-[#FBF5EA] p-5"
              >
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: couleur }}
                >
                  <Icone className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="titre mt-4 text-lg font-bold text-[#421B10]">
                  {titre}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-vwa-dark/70">
                  {texte}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ MÉDIATHÈQUE ============ */}
      <section className="px-6 pt-14 sm:px-10">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-12">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#176B67]">
              Médiathèque
            </p>
            <h2 className="titre mt-4 text-3xl font-bold leading-tight text-[#7E3214] sm:text-[2.4rem]">
              Une mémoire qui se construit
            </h2>
            <span className="mt-4 block h-1 w-14 rounded-full bg-[#176B67]" />
            <p className="mt-5 text-[15px] leading-relaxed text-vwa-dark/80">
              Photos, vidéos, affiches, témoignages et ressources culturelles :
              la médiathèque rassemblera les traces de ce que l&apos;association
              construit. Les premiers fonds se constituent au fil des
              événements.
            </p>

            <Link
              href="/mediatheque"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#176B67] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#115a57]"
            >
              <Images className="h-4 w-4" aria-hidden="true" />
              Explorer la médiathèque
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {APERCU_MEDIATHEQUE.map(({ src, alt }) => (
              <figure
                key={src}
                className="relative aspect-[4/3] overflow-hidden rounded-[1rem] shadow-[0_14px_34px_rgba(28,22,18,0.16)]"
              >
                <Image
                  src={src}
                  alt={alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 25vw"
                  className="object-cover"
                />
                <figcaption className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#200D06]/85 to-transparent px-3 pb-2 pt-6 text-[10.5px] font-medium uppercase tracking-[0.12em] text-white/85">
                  {MENTION_ILLUSTRATIF}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ============ ENGAGEMENTS ============ */}
      <section className="px-6 pt-14 sm:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
            <h2 className="titre text-2xl font-bold leading-tight text-[#B64B08] lg:w-60 lg:shrink-0">
              Rejoignez l&apos;aventure Vwa Kiltirèl
            </h2>

            <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ENGAGEMENTS.map(
                ({ href, titre, texte, degrade, texteSombre, icone: Icone }) => (
                <Link
                  key={titre}
                  href={href}
                  className={`group flex flex-col rounded-[1rem] p-5 shadow-[0_10px_26px_rgba(28,22,18,0.14)] transition duration-300 hover:-translate-y-1 ${
                    texteSombre ? "text-[#281306]" : "text-white"
                  }`}
                  style={{ backgroundImage: degrade }}
                >
                  <Icone className="h-6 w-6 opacity-90" aria-hidden="true" />
                  <span className="titre mt-3 block text-base font-bold leading-snug">
                    {titre}
                  </span>
                  <span
                    className={`mt-1.5 block text-[12.5px] leading-snug ${
                      texteSombre ? "text-[#281306]/80" : "text-white/85"
                    }`}
                  >
                    {texte}
                  </span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-[12.5px] font-bold">
                    Y aller
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============ NEWSLETTER ============ */}
      <section className="mt-14 bg-gradient-to-br from-[#71341F] to-[#45190E] px-6 py-12 sm:px-10">
        <div className="mx-auto w-full max-w-3xl">
          <h2 className="titre text-center text-3xl font-bold text-[#FBF5EA] sm:text-[2.2rem]">
            Restez informé
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-center text-[14.5px] leading-relaxed text-[#FBF5EA]/80">
            Les prochains événements, les coulisses et les appels à bénévoles,
            directement dans votre boîte mail.
          </p>

          {/* Le formulaire garde sa carte claire : le contraste du
              champ de saisie et des messages d'erreur a été réglé
              pour un fond clair. */}
          <div className="mt-8">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
