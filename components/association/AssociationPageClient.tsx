"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Page L'association — refonte de décembre, d'après la maquette.
 *
 * Les visuels viennent de public/images/association. Les six projets
 * sont reçus en props : ils proviennent de la base, pas du code, pour
 * qu'une correction faite dans l'administration se répercute ici.
 *
 * L'en-tête et le pied de page du site restent inchangés : la
 * navigation de la maquette sera traitée séparément.
 */

const A = "/images/association";

export type ProjetCard = {
  slug: string;
  image: string;
  title: string;
  description: string;
};

/* ====================================================================
   DONNÉES
   ================================================================== */

const valeurs = [
  {
    titre: "Transmission",
    texte: "Relier les générations et faire vivre la mémoire.",
    icone: `${A}/icones/transmission.webp`,
  },
  {
    titre: "Partage",
    texte: "Créer du lien et favoriser les rencontres.",
    icone: `${A}/icones/partage.webp`,
  },
  {
    titre: "Diversité",
    texte: "Célébrer la richesse de nos cultures.",
    icone: `${A}/icones/diversite.webp`,
  },
  {
    titre: "Respect",
    texte: "Valoriser les personnes, les histoires et les héritages.",
    icone: `${A}/icones/respect.webp`,
  },
];

const domaines = [
  { titre: "Danse &\npercussions", image: `${A}/domaines/danse-percussions.webp` },
  { titre: "Musique &\nrythmes", image: `${A}/domaines/musique-rythmes.webp` },
  { titre: "Patrimoine\nvestimentaire", image: `${A}/domaines/patrimoine-vestimentaire.webp` },
  { titre: "Mémoire &\ntransmission", image: `${A}/domaines/memoire-transmission.webp` },
  { titre: "Gastronomie &\nsavoir-faire", image: `${A}/domaines/gastronomie-savoir-faire.webp` },
  { titre: "Actions\nintergénérationnelles", image: `${A}/domaines/actions-intergenerationnelles.webp` },
  { titre: "Événements\nculturels", image: `${A}/domaines/evenements-culturels.webp` },
];

const bureau = [
  {
    nom: "Maud ARON",
    role: "Présidente",
    texte: "Vision, représentation et gouvernance.",
    photo: "/membres-bureau/presidente.jpg",
  },
  {
    nom: "Jean VOLCY",
    role: "Coprésident",
    texte: "Stratégie, développement et innovation.",
    photo: "/membres-bureau/co-president.jpg",
  },
  {
    nom: "Stessy ARON VOLCY",
    role: "Secrétaire générale",
    texte: "Administration et coordination associative.",
    photo: "/membres-bureau/secretaire.jpg",
  },
  {
    nom: "Joseph ABENA",
    role: "Trésorier",
    texte: "Gestion financière et suivi budgétaire.",
    photo: "/membres-bureau/tresorier.jpg",
  },
];

const engagements = [
  {
    titre: "Devenir adhérent",
    texte: "Soutenez nos actions et participez à la vie de l'association.",
    href: "/devenir-membre",
    icone: `${A}/icones/adherents.webp`,
    fond: "bg-[#B94A2C]",
  },
  {
    titre: "Devenir bénévole",
    texte: "Partagez votre temps, vos compétences et vos idées.",
    href: "/contact",
    icone: `${A}/icones/benevolat.webp`,
    fond: "bg-[#4A6B30]",
  },
  {
    titre: "Devenir partenaire",
    texte: "Construisons ensemble des projets culturels durables.",
    href: "/partenaires-mecenes",
    icone: `${A}/icones/partenaires.webp`,
    fond: "bg-[#C08A2A]",
  },
  {
    titre: "Faire un don",
    texte: "Contribuez au développement de nos actions culturelles.",
    href: "/don",
    icone: `${A}/icones/don.webp`,
    fond: "bg-[#1C6064]",
  },
];

/* ====================================================================
   OUTILS
   ================================================================== */

/** Apparition au défilement, neutralisée si l'on réduit les animations. */
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();

  if (reduce) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Fleche({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <path
        d="M4 10h11M11 5.5 15.5 10 11 14.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ====================================================================
   PAGE
   ================================================================== */

export default function AssociationPageClient({
  projets,
  fontClass = "",
}: {
  projets: ProjetCard[];
  fontClass?: string;
}) {
  return (
    <div
      className={`${fontClass} relative ml-[calc(50%-50vw)] mr-[calc(50%-50vw)] -mt-6 mb-[-5rem] overflow-hidden bg-[#FBF5EA] [&_.titre]:font-[var(--font-titre)]`}
    >
      {/* ============================================================
          HERO
          ========================================================== */}
      <section className="relative isolate overflow-hidden bg-[#8C3A17]">
        <div className="absolute inset-0">
          <Image
            src={`${A}/images/hero-danse-creole.webp`}
            alt="Danseuse en costume créole lors d'un événement Vwa Kiltirèl"
            fill
            priority
            sizes="100vw"
            /* Ancrage en haut : la photo source est cadrée très serré,
               le haut du foulard est à 2 % du bord. Sur un écran large,
               le conteneur est bien plus allongé que le 16:9 de l'image,
               donc object-cover rogne verticalement — centré, il coupait
               la tête. En ancrant en haut, tout le rognage est pris sur
               le bas de la robe, où il y a de la marge. */
            className="object-cover object-[50%_top]"
          />
          {/* Dégradé du brun vers la photo : le texte doit rester
              lisible quelle que soit la largeur de l'écran. */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#7E3214] via-[#7E3214]/92 to-transparent sm:to-[#7E3214]/10" />
        </div>

        {/* Frise géométrique du bord gauche */}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[52px] opacity-70 lg:block">
          <Image
            src={`${A}/ornements/motif-vertical.webp`}
            alt=""
            fill
            sizes="52px"
            className="object-cover"
          />
        </div>

        <div className="relative mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20 lg:py-24 lg:pl-24">
          <Reveal className="max-w-xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#F3D9A8]">
              Vwa Kiltirèl — Association culturelle à Tours
            </p>
            <span className="mt-4 block h-px w-24 bg-[#E8B55F]/70" />

            <h1 className="mt-6 titre text-[2.6rem] font-bold leading-[1.08] text-white sm:text-[3.4rem]">
              Nos racines.
              <br />
              Nos cultures.
              <br />
              Notre avenir.
            </h1>

            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#F6E7D2]">
              Faire vivre les héritages africains, afro-descendants, créoles et
              caribéens, rapprocher les générations et construire ensemble une
              culture vivante, ouverte et partagée.
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                href="#origine"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#C8912E] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-black/15 transition hover:bg-[#b67f22]"
              >
                Découvrir notre histoire
                <Fleche className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/devenir-membre"
                className="group inline-flex items-center gap-2.5 rounded-full bg-white/95 px-6 py-3 text-sm font-semibold text-[#7E3214] shadow-lg shadow-black/10 transition hover:bg-white"
              >
                Rejoindre l&apos;association
                <Fleche className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <ul className="mt-9 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-[#F3D9A8]">
              {["Héritage culturel", "Transmission", "Partage", "Diversité"].map(
                (mot, i) => (
                  <li key={mot} className="flex items-center gap-3">
                    {i > 0 && (
                      <span className="h-1 w-1 rounded-full bg-[#E8B55F]/70" />
                    )}
                    {mot}
                  </li>
                )
              )}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ============================================================
          ORIGINE + SIGNIFICATION
          ========================================================== */}
      <section id="origine" className="relative scroll-mt-24 bg-[#FBF5EA] py-14 sm:py-16">
        <div className="pointer-events-none absolute -left-10 bottom-0 hidden w-44 opacity-80 lg:block">
          <Image
            src={`${A}/ornements/palme-01.webp`}
            alt=""
            width={300}
            height={263}
            className="h-auto w-full"
          />
        </div>

        <div className="relative mx-auto grid max-w-6xl gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)_minmax(0,1fr)]">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] shadow-[0_18px_40px_rgba(90,45,20,0.16)] lg:aspect-[3/4]">
              <Image
                src={`${A}/images/histoire-transmission.webp`}
                alt="Transmission entre générations au sein de Vwa Kiltirèl"
                fill
                sizes="(max-width: 1024px) 100vw, 300px"
                className="object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={0.08} className="self-center">
            <h2 className="titre text-3xl font-bold text-[#7E3214] sm:text-[2.1rem]">
              L&apos;origine de l&apos;association
            </h2>
            <span className="mt-3 block h-[3px] w-16 rounded-full bg-[#C8912E]" />

            <p className="mt-5 text-[15px] leading-[1.75] text-vwa-dark/80">
              Vwa Kiltirèl est née à Tours d&apos;une volonté commune : créer un
              espace de rencontre, de transmission et de valorisation des
              cultures africaines, afro-descendantes, créoles et caribéennes.
              Portée par des passionnés de culture, de patrimoine et de lien
              social, l&apos;association répond à un besoin : faire vivre nos
              héritages dans la diversité du territoire tourangeau.
            </p>
          </Reveal>

          <Reveal delay={0.16}>
            <div className="relative overflow-hidden rounded-[1.5rem] bg-[#FDF6E7] p-6 shadow-[0_14px_34px_rgba(90,45,20,0.10)] ring-1 ring-[#C8912E]/15">
              <div className="pointer-events-none absolute -right-6 -top-4 w-28 opacity-90">
                <Image
                  src={`${A}/ornements/hibiscus.webp`}
                  alt=""
                  width={293}
                  height={242}
                  className="h-auto w-full"
                />
              </div>

              <h3 className="titre relative text-xl font-bold leading-snug text-[#7E3214]">
                Que signifie
                <br />
                «&nbsp;Vwa Kiltirèl&nbsp;» ?
              </h3>

              <p className="relative mt-4 text-[14px] leading-[1.7] text-vwa-dark/80">
                En créole, «&nbsp;Vwa&nbsp;» signifie la voix,
                l&apos;expression, la parole. «&nbsp;Kiltirèl&nbsp;» renvoie à
                la culture, aux patrimoines et aux savoir-faire. Vwa Kiltirèl,
                c&apos;est donc la{" "}
                <strong className="font-semibold text-[#B94A2C]">
                  voix des cultures
                </strong>
                , un espace pour les faire entendre, les partager et les
                transmettre.
              </p>

              <div className="relative mt-5 flex justify-end">
                <Image
                  src={`${A}/ornements/tambour-hibiscus.webp`}
                  alt=""
                  width={700}
                  height={853}
                  className="h-28 w-auto object-contain"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================================================
          MISSION & VISION
          ========================================================== */}
      <section className="relative overflow-hidden bg-[#FDF8EE] py-14">
        <div className="pointer-events-none absolute -right-6 bottom-0 hidden w-[30%] max-w-[380px] opacity-90 lg:block">
          <Image
            src={`${A}/ornements/coucher-soleil.webp`}
            alt=""
            width={700}
            height={217}
            className="h-auto w-full"
          />
        </div>

        <div className="relative mx-auto grid max-w-5xl gap-10 px-5 sm:px-8 md:grid-cols-2 md:gap-14 lg:max-w-4xl lg:pr-0">
          {[
            {
              titre: "Notre mission",
              icone: `${A}/icones/mission.webp`,
              texte:
                "Préserver, valoriser et transmettre les cultures africaines, afro-descendantes, créoles et caribéennes à travers des actions culturelles, artistiques, éducatives et intergénérationnelles.",
            },
            {
              titre: "Notre vision",
              icone: `${A}/icones/vision.webp`,
              texte:
                "Une société plus ouverte, inclusive et solidaire, où la diversité culturelle est reconnue comme une richesse pour le vivre-ensemble.",
            },
          ].map((bloc, i) => (
            <Reveal key={bloc.titre} delay={i * 0.1}>
              <div className={i === 1 ? "md:border-l md:border-[#C8912E]/25 md:pl-14" : ""}>
                <div className="flex items-start gap-4">
                  <Image
                    src={bloc.icone}
                    alt=""
                    width={128}
                    height={128}
                    className="h-11 w-11 shrink-0"
                  />
                  <div>
                    <h2 className="titre text-2xl font-bold text-[#7E3214]">
                      {bloc.titre}
                    </h2>
                    <p className="mt-2.5 text-[14.5px] leading-[1.75] text-vwa-dark/80">
                      {bloc.texte}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============================================================
          NOS VALEURS
          ========================================================== */}
      <section className="relative overflow-hidden bg-[#44562B] py-12 text-white">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 opacity-25">
          <Image
            src={`${A}/ornements/motif-vertical.webp`}
            alt=""
            fill
            sizes="64px"
            className="object-cover"
          />
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,2.4fr)] lg:pl-20">
          <Reveal>
            <h2 className="titre text-[2rem] font-bold leading-tight">
              Nos valeurs
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-white/70">
              Les fondements de notre engagement.
            </p>
          </Reveal>

          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
            {valeurs.map((valeur, i) => (
              <Reveal key={valeur.titre} delay={0.06 * i}>
                <div
                  className={`text-center ${
                    i > 0 ? "sm:border-l sm:border-white/15 sm:pl-6" : ""
                  }`}
                >
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/90 shadow-sm">
                    <Image
                      src={valeur.icone}
                      alt=""
                      width={128}
                      height={128}
                      className="h-7 w-7"
                    />
                  </span>
                  <h3 className="titre mt-3 text-[17px] font-bold">
                    {valeur.titre}
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-[190px] text-[12.5px] leading-snug text-white/72">
                    {valeur.texte}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          DOMAINES D'INTERVENTION
          ========================================================== */}
      <section className="bg-[#FBF5EA] py-14">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2.6fr)]">
          <Reveal>
            <h2 className="titre text-[1.9rem] font-bold leading-tight text-[#7E3214]">
              Nos domaines
              <br />
              d&apos;intervention
            </h2>
            <span className="mt-3 block h-[3px] w-14 rounded-full bg-[#C8912E]" />
            <p className="mt-4 text-[14px] leading-relaxed text-vwa-dark/75">
              Des actions variées pour faire vivre et rayonner nos cultures.
            </p>
          </Reveal>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-7">
            {domaines.map((domaine, i) => (
              <Reveal key={domaine.titre} delay={0.04 * i}>
                <figure className="text-center">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl shadow-[0_8px_20px_rgba(90,45,20,0.12)]">
                    <Image
                      src={domaine.image}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 120px"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-2 whitespace-pre-line text-[11.5px] font-semibold leading-tight text-vwa-dark/85">
                    {domaine.titre}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          PROJETS 2027
          ========================================================== */}
      {projets.length > 0 && (
        <section className="relative overflow-hidden bg-[#5E2A12] py-14 text-white">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-14 opacity-25">
            <Image
              src={`${A}/ornements/motif-vertical.webp`}
              alt=""
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>

          <div className="relative mx-auto grid max-w-6xl gap-9 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,2.3fr)] lg:pl-20">
            <Reveal className="self-center">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#E8B55F]">
                Programmation prévisionnelle 2027
              </p>
              <h2 className="titre mt-3 text-[2rem] font-bold leading-tight">
                Nos projets 2027
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-white/75">
                Une année placée sous le signe de la découverte, de la
                transmission et du partage culturel.
              </p>

              <Link
                href="/evenements"
                className="group mt-6 inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-[#C8912E] px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#b67f22]"
              >
                Voir toute la programmation
                <Fleche className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Reveal>

            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
              {projets.map((projet, i) => (
                <Reveal key={projet.slug} delay={0.05 * i}>
                  <Link
                    href={`/evenements/${projet.slug}`}
                    className="group block overflow-hidden rounded-xl bg-[#6E3418] shadow-[0_10px_24px_rgba(0,0,0,0.22)] ring-1 ring-white/8 transition hover:ring-[#E8B55F]/40"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={projet.image}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 150px"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="p-2.5">
                      <h3 className="text-[12.5px] font-bold leading-tight text-white">
                        {projet.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[10.5px] leading-snug text-white/60">
                        {projet.description}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          ÉQUIPE + TOURS
          ========================================================== */}
      <section className="bg-[#FBF5EA] py-14">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Reveal>
            <h2 className="titre text-[1.9rem] font-bold text-[#7E3214]">
              L&apos;équipe de Vwa Kiltirèl
            </h2>
            <span className="mt-3 block h-[3px] w-14 rounded-full bg-[#C8912E]" />
            <p className="mt-3 text-[13.5px] italic text-vwa-dark/65">
              Un bureau engagé et complémentaire, au service d&apos;une ambition
              culturelle commune.
            </p>

            <div className="mt-7 grid grid-cols-2 items-stretch gap-4 sm:grid-cols-4">
              {bureau.map((membre, i) => (
                <Reveal key={membre.role} delay={0.06 * i} className="h-full">
                  <article className="flex h-full flex-col overflow-hidden rounded-[1.1rem] bg-white shadow-[0_10px_26px_rgba(90,45,20,0.10)] ring-1 ring-[#C8912E]/12">
                    <div className="relative aspect-square overflow-hidden">
                      <Image
                        src={membre.photo}
                        alt={`${membre.nom}, ${membre.role.toLowerCase()} de Vwa Kiltirèl`}
                        fill
                        sizes="(max-width: 640px) 45vw, 170px"
                        className="object-cover"
                      />
                    </div>
                    <div className="relative flex flex-1 flex-col p-3 pb-9 text-center">
                      <h3 className="text-[13px] font-bold leading-tight text-vwa-dark">
                        {membre.nom}
                      </h3>
                      <p className="mt-0.5 text-[11.5px] font-semibold text-[#B94A2C]">
                        {membre.role}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-snug text-vwa-dark/60">
                        {membre.texte}
                      </p>
                      <span className="absolute bottom-2.5 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#C8912E]/15 text-[#C8912E]">
                        <Fleche className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="relative overflow-hidden rounded-[1.4rem] bg-[#FDF6E7] shadow-[0_14px_34px_rgba(90,45,20,0.12)] ring-1 ring-[#C8912E]/15">
              <div className="relative aspect-[16/10]">
                <Image
                  src={`${A}/images/tours-illustration.webp`}
                  alt="Illustration de Tours et des bords de Loire"
                  fill
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="object-cover"
                />
              </div>

              <div className="p-6">
                <h2 className="titre text-[1.6rem] font-bold leading-tight text-[#7E3214]">
                  Tours et
                  <br />
                  la Touraine
                </h2>
                <p className="mt-3 text-[13.5px] leading-[1.7] text-vwa-dark/80">
                  Implantée à Tours, Vwa Kiltirèl s&apos;inscrit pleinement dans
                  la vie culturelle locale et contribue au dynamisme du
                  territoire tourangeau, en tissant des liens entre les cultures
                  d&apos;ici et d&apos;ailleurs.
                </p>

                <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#B94A2C] px-4 py-2 text-[12.5px] font-semibold text-white">
                  <Image
                    src={`${A}/icones/localisation.webp`}
                    alt=""
                    width={128}
                    height={128}
                    className="h-4 w-4"
                  />
                  Tours (37) — Touraine
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================================================
          APPELS À L'ENGAGEMENT
          ========================================================== */}
      <section className="bg-[#FBF5EA] px-5 pb-16 sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {engagements.map((item, i) => (
            <Reveal key={item.titre} delay={0.06 * i}>
              <Link
                href={item.href}
                className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-[1.1rem] ${item.fond} p-5 text-white shadow-[0_12px_28px_rgba(90,45,20,0.18)] transition-transform duration-300 hover:-translate-y-1`}
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <Image
                      src={item.icone}
                      alt=""
                      width={128}
                      height={128}
                      className="h-7 w-7"
                    />
                    <h3 className="titre text-[1.15rem] font-bold">
                      {item.titre}
                    </h3>
                  </div>
                  <p className="mt-2.5 max-w-[88%] text-[12.5px] leading-snug text-white/85">
                    {item.texte}
                  </p>
                </div>

                <span className="mt-5 self-end flex h-7 w-7 items-center justify-center rounded-full bg-white/22 transition group-hover:bg-white/35">
                  <Fleche className="h-4 w-4" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
