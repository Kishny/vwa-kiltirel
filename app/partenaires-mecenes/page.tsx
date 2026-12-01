import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  FileText,
  Heart,
  Quote,
  Sparkles,
} from "lucide-react";

import { connectToDatabase } from "@/lib/mongodb";
import Partner, { PARTNER_PUBLIC_FIELDS } from "@/models/Partner";
import PartnerTestimonial from "@/models/PartnerTestimonial";
import PartnershipDocument from "@/models/PartnershipDocument";
import { getPartnershipSettings } from "@/lib/partnerships/settings";
import {
  PARTNERSHIP_FAQ,
  PROCESS_STEPS,
  VISION_VALUES,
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
import ImpactCounters from "@/components/partenaires/ImpactCounters";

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
export const revalidate = 300;

type TestimonialDoc = {
  _id: unknown;
  organizationName: string;
  quote: string;
  authorName: string;
  authorRole: string;
  logoUrl: string;
  authorPhotoUrl: string;
};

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
    testimonials: [] as TestimonialDoc[],
    documents: [] as DocumentDoc[],
  };

  try {
    await connectToDatabase();

    const [partners, testimonials, documents] = await Promise.all([
      Partner.find({ isPublished: true })
        .select(PARTNER_PUBLIC_FIELDS)
        .sort({ displayOrder: 1, name: 1 })
        .lean(),
      // Un témoignage n'apparaît qu'avec l'autorisation explicite de
      // la personne citée.
      PartnerTestimonial.find({ isPublished: true, authorizationConfirmed: true })
        .sort({ displayOrder: 1, createdAt: -1 })
        .lean(),
      // Aucun lien de téléchargement sans fichier réellement présent.
      PartnershipDocument.find({ isPublic: true, fileUrl: { $nin: ["", null] } })
        .sort({ displayOrder: 1, title: 1 })
        .lean(),
    ]);

    return {
      partners: JSON.parse(JSON.stringify(partners)) as PublicPartner[],
      testimonials: JSON.parse(JSON.stringify(testimonials)) as TestimonialDoc[],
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
  const heroImage = settings.heroImageUrl || "/images/mediatheque/asso-decor-1.webp";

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

      <main>
        {/* ==================== 1. HERO ==================== */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <Image
              src={heroImage}
              alt=""
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
            {/* Double voile : garantit le contraste du texte quelle que
                soit la photographie choisie en administration. */}
            <div className="absolute inset-0 bg-vwa-dark/72" />
            <div className="absolute inset-0 bg-gradient-to-b from-vwa-dark/55 via-vwa-dark/35 to-vwa-background" />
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
                href="#notre-vision"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-medium text-white/90 transition hover:border-white/60 hover:text-white"
              >
                Découvrir nos engagements
              </Link>
            </div>
          </div>
        </section>

        {/* ==================== 2. NOTRE VISION ==================== */}
        {visible.vision && (
          <section
            id="notre-vision"
            className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
          >
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div className="relative order-2 h-72 overflow-hidden rounded-[2rem] sm:h-96 lg:order-1">
                <Image
                  src="/images/mediatheque/pique-nique-culturel.webp"
                  alt="Participants réunis lors d'un rendez-vous culturel de l'association"
                  fill
                  className="object-cover"
                  sizes="(min-width: 1024px) 50vw, 100vw"
                />
              </div>

              <div className="order-1 lg:order-2">
                <SectionHeading
                  eyebrow="Notre vision du partenariat"
                  title="Bien plus qu'un soutien, une aventure collective."
                  description="Nos actions existent parce que des personnes et des structures choisissent d'y contribuer. Un partenariat, pour nous, n'est pas une ligne budgétaire : c'est une relation de travail où chacun apporte ce qu'il sait faire."
                  centered={false}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  {VISION_VALUES.map((value) => (
                    <div
                      key={value.title}
                      className="rounded-2xl border border-vwa-dark/8 bg-white p-5 shadow-sm"
                    >
                      <h3 className="text-sm font-bold text-vwa-dark">
                        {value.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-vwa-dark/65">
                        {value.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ==================== 3. NOS PARTENAIRES ==================== */}
        {visible.partners && (
          <section
            id="nos-partenaires"
            className="bg-white/60 py-16 sm:py-20"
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

        {/* ==================== 7. IMPACT ==================== */}
        {visible.impact && settings.indicators.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20">
            <SectionHeading
              eyebrow="Notre impact culturel"
              title="L'activité de l'association en chiffres"
            />
            <ImpactCounters indicators={settings.indicators} />
          </section>
        )}

        {/* ==================== 8. DEVENIR PARTENAIRE EN 4 ÉTAPES ==================== */}
        {visible.process && (
          <section className="bg-white/60 py-16 sm:py-20">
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

        {/* ==================== 10. TÉMOIGNAGES ==================== */}
        {visible.testimonials && data.testimonials.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20">
            <SectionHeading eyebrow="Ils en parlent" title="La parole à nos partenaires" />

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {data.testimonials.map((testimonial) => (
                <figure
                  key={String(testimonial._id)}
                  className="flex flex-col rounded-2xl border border-vwa-dark/8 bg-white p-6 shadow-sm"
                >
                  <Quote
                    className="mb-3 h-6 w-6 text-vwa-accent/50"
                    aria-hidden="true"
                  />
                  <blockquote className="flex-1 text-sm leading-relaxed text-vwa-dark/75">
                    {testimonial.quote}
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 border-t border-vwa-dark/8 pt-4">
                    {testimonial.authorPhotoUrl && (
                      <Image
                        src={testimonial.authorPhotoUrl}
                        alt=""
                        width={40}
                        height={40}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-vwa-dark">
                        {testimonial.authorName}
                      </p>
                      <p className="truncate text-xs text-vwa-dark/55">
                        {testimonial.authorRole
                          ? `${testimonial.authorRole} — ${testimonial.organizationName}`
                          : testimonial.organizationName}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* ==================== 11. FORMULAIRE ==================== */}
        {visible.form && (
          <section
            id="formulaire"
            className="scroll-mt-24 bg-white/60 py-16 sm:py-20"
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
      </main>
    </PrefillProvider>
  );
}
