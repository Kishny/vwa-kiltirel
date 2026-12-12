import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Download,
  FileText,
  Handshake,
  Heart,
  Landmark,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";

import { connectToDatabase } from "@/lib/mongodb";
import Partner, { PARTNER_PUBLIC_FIELDS } from "@/models/Partner";
import PartnershipDocument from "@/models/PartnershipDocument";
import { getPartnershipSettings } from "@/lib/partnerships/settings";
import { getPublicEvents } from "@/lib/events-repository";
import { EVENT_CARD_PHOTOS } from "@/components/events/constants/eventPresentation";
import {
  PARTNERSHIP_FAQ,
  PROCESS_STEPS,
  WHY_SUPPORT,
} from "@/lib/partnerships/content";
import {
  SITE_URL,
  SITE_NAME,
  OG_IMAGE,
  absoluteUrl,
  canonicalUrl,
  organizationRef,
} from "@/lib/seo";

import { PrefillProvider } from "@/components/partenaires/PrefillContext";
import SupportOffersSection from "@/components/partenaires/SupportOffersSection";
import PartnershipFormSection from "@/components/partenaires/PartnershipFormSection";
import PartnersGrid, {
  type PublicPartner,
} from "@/components/partenaires/PartnersGrid";
import PartnershipFaq from "@/components/partenaires/PartnershipFaq";

const PAGE_PATH = "/partenaires-mecenes";
const PAGE_URL = canonicalUrl(PAGE_PATH);

const META_DESCRIPTION =
  "Devenez partenaire ou mécène de Vwa Kiltirèl et contribuez à la valorisation, à la préservation et à la transmission des cultures africaines, afro-descendantes et afro-caribéennes.";

export const metadata: Metadata = {
  title: "Partenaires & Mécènes | Vwa Kiltirèl",
  description: META_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: "Partenaires & Mécènes | Vwa Kiltirèl",
    description: META_DESCRIPTION,
    url: PAGE_URL,
    type: "website",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Partenaires & Mécènes | Vwa Kiltirèl",
    description: META_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

/**
 * La page est régénérée périodiquement : les partenaires publiés en
 * administration apparaissent sans redéploiement, tout en gardant une
 * page statique et rapide pour les visiteurs.
 */
/**
 * Titres de la page, comme sur les autres pages refondues. La police
 * est chargée ici et appliquée par la classe `.titre`.
 */
const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-titre",
  weight: ["600", "700"],
});

export const revalidate = 300;

type DocumentDoc = {
  _id: unknown;
  title: string;
  description: string;
  fileUrl: string;
  fileFormat: string;
  updatedAt: Date;
};

/**
 * Lectures publiques. Chacune est isolée : si la base est injoignable,
 * la page s'affiche avec ses sections éditoriales et son formulaire
 * plutôt que de renvoyer une erreur.
 */
async function loadPublicData() {
  const empty = {
    partners: [] as PublicPartner[],
    documents: [] as DocumentDoc[],
  };

  try {
    await connectToDatabase();

    const [partners, documents] = await Promise.all([
      Partner.find({ isPublished: true })
        .select(PARTNER_PUBLIC_FIELDS)
        .sort({ displayOrder: 1, name: 1 })
        .lean(),
      // Aucun lien de téléchargement sans fichier réellement présent.
      PartnershipDocument.find({ isPublic: true, fileUrl: { $nin: ["", null] } })
        .sort({ displayOrder: 1, title: 1 })
        .lean(),
    ]);

    return {
      partners: JSON.parse(JSON.stringify(partners)) as PublicPartner[],
      documents: JSON.parse(JSON.stringify(documents)) as DocumentDoc[],
    };
  } catch (error) {
    console.error("/partenaires-mecenes : lecture des données impossible", error);
    return empty;
  }
}

function SectionHeading({
  eyebrow,
  title,
  description,
  centered = true,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  centered?: boolean;
}) {
  return (
    <div className={`mb-10 ${centered ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}`}>
      {eyebrow && (
        <div
          className={`mb-3 flex items-center gap-3 ${centered ? "justify-center" : ""}`}
        >
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-vwa-accent/60" />
          <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-vwa-accent/85">
            {eyebrow}
          </span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-vwa-accent/60" />
        </div>
      )}
      <h2 className="text-2xl font-bold leading-tight text-vwa-dark sm:text-3xl lg:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-sm leading-relaxed text-vwa-dark/70 sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}

export default async function PartenairesMecenesPage() {
  const [settings, data] = await Promise.all([
    getPartnershipSettings(),
    loadPublicData(),
  ]);

  const { sectionsVisible: visible } = settings;

  // Un niveau n'est publié que s'il a été rendu visible depuis
  // l'administration et qu'il décrit au moins une contrepartie.
  // Les projets affichés sont ceux de la programmation publiée : pas
  // de double saisie, et un projet retiré de la base disparaît d'ici.
  const projetsSoutenables = (await getPublicEvents())
    .filter((event) => EVENT_CARD_PHOTOS[event.slug])
    .slice(0, 6);

  const niveauxVisibles = settings.tiers.filter(
    (niveau) => niveau.isVisible && niveau.benefits.length > 0
  );
  const heroImage = settings.heroImageUrl ||
    "/images/partenaires/hero/partenaires-heritages.webp";

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Partenaires & Mécènes",
        item: PAGE_URL,
      },
    ],
  };

  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${PAGE_URL}#page`,
    name: "Partenaires & Mécènes | Vwa Kiltirèl",
    description: META_DESCRIPTION,
    url: PAGE_URL,
    inLanguage: "fr-FR",
    about: organizationRef,
    primaryImageOfPage: absoluteUrl(heroImage),
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${PAGE_URL}#faq`,
    inLanguage: "fr-FR",
    mainEntity: PARTNERSHIP_FAQ.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <PrefillProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {visible.faq && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      {/* Un <div> et non un <main> : le gabarit du site en pose déjà
          un, et deux <main> imbriqués égarent les lecteurs d'écran. */}
      <div
        className={`relative ml-[calc(50%-50vw)] mr-[calc(50%-50vw)] -mt-6 mb-[-5rem] overflow-hidden ${playfair.variable} [&_h1]:font-[family-name:var(--font-titre)] [&_h2]:font-[family-name:var(--font-titre)] [&_h3]:font-[family-name:var(--font-titre)]`}
      >
        {/* ==================== 1. HERO ==================== */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[#082D43]">
            <div className="absolute inset-0 lg:left-[40%]">
              <Image
                src={heroImage}
                alt=""
                fill
                priority
                className="object-cover object-[60%_center]"
                sizes="(min-width: 1024px) 60vw, 100vw"
              />
            </div>
            {/* Dégradé plutôt qu'un voile uni : le texte garde son
                contraste à gauche, la photographie reste lisible à
                droite, quelle que soit l'image choisie en
                administration. */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#082D43] via-[#082D43]/92 to-[#082D43]/35 lg:to-transparent" />
          </div>

          <div className="absolute inset-y-0 left-0 z-10 w-9 opacity-90 sm:w-12">
            <Image
              src="/images/partenaires/ornements/frise-verticale.webp"
              alt=""
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>

          <div className="relative z-10 mx-auto max-w-5xl px-4 pb-20 pt-14 sm:px-6 sm:pb-24 sm:pt-20">
            <nav aria-label="Fil d'Ariane" className="mb-8">
              <ol className="flex flex-wrap items-center gap-2 text-xs text-white/70">
                <li>
                  <Link href="/" className="transition hover:text-white">
                    Accueil
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li className="font-medium text-white">Partenaires &amp; Mécènes</li>
              </ol>
            </nav>

            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-vwa-accent">
              {settings.heroEyebrow}
            </p>

            <h1 className="max-w-3xl text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
              {settings.heroTitle}
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              {settings.heroDescription}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="#formulaire"
                className="inline-flex items-center gap-2 rounded-full bg-vwa-accent px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-vwa-accent/90"
              >
                Devenir partenaire
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="#formes-de-soutien"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Devenir mécène
              </Link>
              <Link
                href="#nos-engagements"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-medium text-white/90 transition hover:border-white/60 hover:text-white"
              >
                Découvrir nos engagements
              </Link>
            </div>
          </div>
        </section>

        {/* ==================== 2. VALEURS ==================== */}
        {/* L'ancre est la cible du bouton « Découvrir nos
            engagements » du héros : ne pas la retirer sans corriger
            ce lien. */}
        <section
          id="nos-engagements"
          className="scroll-mt-24 border-y border-vwa-dark/8 bg-[#FDF6EA] py-5"
        >
          <ul className="mx-auto flex w-full max-w-6xl flex-wrap justify-center gap-x-10 gap-y-4 px-4 sm:px-6 lg:justify-between">
            {[
              { icon: Landmark, titre: "Patrimoine", texte: "Valoriser nos cultures" },
              { icon: Users, titre: "Transmission", texte: "Relier les générations" },
              { icon: Handshake, titre: "Engagement", texte: "Soutenir des projets concrets" },
              { icon: MapPin, titre: "Impact local", texte: "Contribuer à la vie culturelle de Tours" },
            ].map(({ icon: Icon, titre, texte }) => (
              <li key={titre} className="flex items-center gap-3">
                <Icon className="h-6 w-6 shrink-0 text-vwa-accent" aria-hidden="true" />
                <span className="leading-tight">
                  <span className="block text-[14px] font-bold text-vwa-dark">{titre}</span>
                  <span className="block text-[12px] text-vwa-dark/65">{texte}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* ==================== 3. NOS PARTENAIRES ==================== */}
        {visible.partners && (
          <section
            id="nos-partenaires"
            className="py-16 sm:py-20"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <SectionHeading
                eyebrow="Ils nous accompagnent"
                title="Nos partenaires et mécènes"
                description="Les organisations qui soutiennent Vwa Kiltirèl et rendent nos actions possibles."
              />
              <PartnersGrid partners={data.partners} />
            </div>
          </section>
        )}

        {/* ==================== 4. FORMES DE SOUTIEN ==================== */}
        {visible.supportTypes && (
          <section
            id="formes-de-soutien"
            className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
          >
            <SectionHeading
              eyebrow="Les différentes formes de soutien"
              title="À chaque engagement, une manière d'agir."
              description="Un soutien ne prend pas qu'une forme financière. Voici les six façons de nous accompagner."
            />
            <SupportOffersSection />
          </section>
        )}

        {/* ==================== 5. POURQUOI SOUTENIR ==================== */}
        {visible.why && (
          <section className="bg-vwa-primary py-16 sm:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="mx-auto mb-10 max-w-3xl text-center">
                <div className="mb-3 flex items-center justify-center gap-3">
                  <span className="h-px w-8 bg-gradient-to-r from-transparent to-vwa-accent" />
                  <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-vwa-accent">
                    Pourquoi nous soutenir
                  </span>
                  <span className="h-px w-8 bg-gradient-to-l from-transparent to-vwa-accent" />
                </div>
                <h2 className="text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-4xl">
                  Ce que votre engagement rend possible
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {WHY_SUPPORT.map((reason) => (
                  <div
                    key={reason.title}
                    className="rounded-2xl bg-white/10 p-5 backdrop-blur-sm"
                  >
                    <Sparkles
                      className="mb-3 h-5 w-5 text-vwa-accent"
                      aria-hidden="true"
                    />
                    <h3 className="text-base font-bold text-white">
                      {reason.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/75">
                      {reason.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Distinction mécénat / sponsoring, exigée au § 5 */}
              <div className="mt-10 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-white/15 bg-white/5 p-5">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-vwa-accent">
                    Mécénat
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">
                    Soutien apporté sans contrepartie commerciale directe. La
                    valorisation se limite à une reconnaissance publique : mention
                    du nom, présence du logo sur cette page avec votre accord.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/5 p-5">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-vwa-accent">
                    Sponsoring
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">
                    Collaboration comprenant des contreparties commerciales
                    définies contractuellement : visibilité de marque, espace
                    dédié, présence sur les supports de l&apos;événement.
                  </p>
                </div>
              </div>

              {/* Aucune promesse fiscale tant que l'éligibilité n'est pas confirmée */}
              <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-white/60">
                {settings.taxEligibilityConfirmed && settings.taxNotice
                  ? settings.taxNotice
                  : "L'éligibilité de l'association au régime fiscal du mécénat n'est pas encore officiellement confirmée. Aucun reçu fiscal ne peut donc être garanti à ce jour ; l'information sera publiée ici dès qu'elle sera établie."}
              </p>
            </div>
          </section>
        )}

        {/* ==================== 6. PROJETS À SOUTENIR ==================== */}
        {visible.projects && (
          <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <SectionHeading
              eyebrow="Les projets à soutenir"
              title="Des actions concrètes, que vous pouvez suivre"
              description="Notre programmation est publiée sur le site. Vous pouvez soutenir une action précise plutôt que l'association dans son ensemble."
            />

            {projetsSoutenables.length > 0 && (
              <ul className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {projetsSoutenables.map((projet) => (
                  <li key={projet.slug}>
                    <Link
                      href={`/evenements/${projet.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-vwa-dark/8 bg-white shadow-[0_10px_28px_rgba(28,22,18,0.07)] transition duration-300 hover:-translate-y-1"
                    >
                      <span className="relative block aspect-[16/10] overflow-hidden">
                        <Image
                          src={EVENT_CARD_PHOTOS[projet.slug]}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      </span>
                      <span className="flex flex-1 flex-col px-5 pb-5 pt-4">
                        <span className="titre text-lg font-bold leading-tight text-[#7E3214]">
                          {projet.title}
                        </span>
                        {projet.shortDescription && (
                          <span className="mt-2 text-sm leading-relaxed text-vwa-dark/70">
                            {projet.shortDescription}
                          </span>
                        )}
                        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-vwa-primary">
                          Découvrir ce projet
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <div className="rounded-[2rem] border border-vwa-dark/8 bg-white p-8 text-center shadow-sm sm:p-10">
              <p className="mx-auto max-w-2xl text-sm leading-relaxed text-vwa-dark/70">
                Les budgets prévisionnels et les montants déjà financés ne sont
                pas publiés tant qu&apos;ils n&apos;ont pas été arrêtés et validés
                par le bureau. En attendant, la programmation détaille les
                ateliers, rencontres et événements que vous pouvez accompagner.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/evenements"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-vwa-primary to-vwa-dark px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:shadow-xl"
                >
                  Voir la programmation
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="#formulaire"
                  className="inline-flex items-center gap-2 rounded-full border border-vwa-dark/15 bg-white px-6 py-3 text-sm font-medium text-vwa-dark/80 transition hover:border-vwa-primary/40 hover:text-vwa-primary"
                >
                  Soutenir un projet
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* ==================== 7. NIVEAUX DE PARTENARIAT ====================
            N'apparaît que si au moins un niveau a été rendu visible depuis
            l'administration : les contreparties engagent l'association, elles
            ne se publient pas par défaut. */}
        {niveauxVisibles.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <SectionHeading
              eyebrow="Nos niveaux de partenariat"
              title="Des formules adaptées à vos objectifs"
              description="À votre engagement et à vos moyens."
            />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {niveauxVisibles.map((niveau, i) => {
                const fonds = [
                  "/images/partenaires/niveaux/essentiel.webp",
                  "/images/partenaires/niveaux/heritage.webp",
                  "/images/partenaires/niveaux/rayonnement.webp",
                  "/images/partenaires/niveaux/signature.webp",
                ];
                return (
                  <article
                    key={niveau.key || niveau.name}
                    className="flex flex-col overflow-hidden rounded-2xl border border-vwa-dark/8 bg-white shadow-[0_10px_28px_rgba(28,22,18,0.08)]"
                  >
                    <div className="relative px-5 py-5">
                      <Image
                        src={fonds[i % fonds.length]}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 25vw, 100vw"
                        className="object-cover"
                      />
                      <div className="relative">
                        <h3 className="titre text-lg font-bold text-white drop-shadow">
                          {niveau.name}
                        </h3>
                        {niveau.audience && (
                          <p className="mt-1 text-[12.5px] leading-snug text-white/90 drop-shadow">
                            {niveau.audience}
                          </p>
                        )}
                      </div>
                    </div>

                    <ul className="flex flex-1 flex-col gap-2 px-5 py-5">
                      {niveau.benefits.map((avantage) => (
                        <li
                          key={avantage}
                          className="flex items-start gap-2 text-[13px] leading-snug text-vwa-dark/75"
                        >
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-vwa-green"
                            aria-hidden="true"
                          />
                          {avantage}
                        </li>
                      ))}
                    </ul>

                    <div className="px-5 pb-5">
                      <Link
                        href="#formulaire"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-vwa-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-vwa-dark"
                      >
                        Nous contacter
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ==================== 8. DEVENIR PARTENAIRE EN 4 ÉTAPES ==================== */}
        {visible.process && (
          <section className="py-16 sm:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <SectionHeading
                eyebrow="Comment cela se passe"
                title="Devenir partenaire en quatre étapes"
              />

              <ol className="relative grid gap-6 lg:grid-cols-4">
                {/* Trait de liaison, horizontal sur grand écran uniquement */}
                <div
                  className="absolute left-0 right-0 top-9 hidden h-px bg-vwa-dark/10 lg:block"
                  aria-hidden="true"
                />

                {PROCESS_STEPS.map((step) => (
                  <li key={step.number} className="relative">
                    <div className="relative z-10 mb-4 flex h-[72px] w-[72px] items-center justify-center rounded-full border border-vwa-accent/25 bg-white text-xl font-extrabold text-vwa-accent shadow-sm">
                      {step.number}
                    </div>
                    <h3 className="text-base font-bold text-vwa-dark">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-vwa-dark/65">
                      {step.description}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* ==================== 9. DOCUMENTATION ==================== */}
        {visible.documents && data.documents.length > 0 && (
          <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
            <SectionHeading
              eyebrow="Documentation"
              title="Nos dossiers à télécharger"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              {data.documents.map((document) => (
                <a
                  key={String(document._id)}
                  href={document.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-4 rounded-2xl border border-vwa-dark/8 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-vwa-primary/10 text-vwa-primary">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-vwa-dark group-hover:text-vwa-primary">
                      {document.title}
                    </span>
                    {document.description && (
                      <span className="mt-1 block text-sm leading-relaxed text-vwa-dark/60">
                        {document.description}
                      </span>
                    )}
                    <span className="mt-2 flex items-center gap-2 text-xs text-vwa-dark/45">
                      {document.fileFormat && (
                        <span className="uppercase">{document.fileFormat}</span>
                      )}
                      <span>
                        Mis à jour le{" "}
                        {new Intl.DateTimeFormat("fr-FR").format(
                          new Date(document.updatedAt)
                        )}
                      </span>
                    </span>
                  </span>
                  <Download
                    className="h-4 w-4 shrink-0 text-vwa-dark/35 transition group-hover:text-vwa-primary"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </section>
        )}

        {/* ==================== 11. FORMULAIRE ==================== */}
        {visible.form && (
          <section
            id="formulaire"
            className="scroll-mt-24 py-16 sm:py-20"
          >
            <div className="mx-auto max-w-3xl px-4 sm:px-6">
              <SectionHeading
                eyebrow="Prendre contact"
                title="Construisons un partenariat"
                description="Décrivez votre structure et ce que vous aimeriez construire avec nous. Nous revenons vers vous pour en discuter."
              />
              <PartnershipFormSection />
            </div>
          </section>
        )}

        {/* ==================== 12. FAQ ==================== */}
        {visible.faq && (
          <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <SectionHeading eyebrow="Questions fréquentes" title="Vos questions" />
            <PartnershipFaq items={PARTNERSHIP_FAQ} />
          </section>
        )}

        {/* ==================== 13. APPEL À L'ACTION ==================== */}
        <section className="relative overflow-hidden bg-vwa-dark py-20 sm:py-24">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-vwa-accent/15 blur-3xl" />
            <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-vwa-primary/25 blur-3xl" />
          </div>

          <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
            <Heart className="mx-auto mb-5 h-8 w-8 text-vwa-accent" aria-hidden="true" />
            <h2 className="text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-4xl">
              {settings.ctaTitle}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
              {settings.ctaDescription}
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="#formulaire"
                className="inline-flex items-center gap-2 rounded-full bg-vwa-accent px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-vwa-accent/90"
              >
                Construisons un partenariat
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              {/* Le bouton de téléchargement n'apparaît que si un dossier existe */}
              {data.documents.length > 0 && (
                <a
                  href={data.documents[0].fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Télécharger notre dossier
                </a>
              )}

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-medium text-white/90 transition hover:border-white/60 hover:text-white"
              >
                Contacter l&apos;association
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PrefillProvider>
  );
}
