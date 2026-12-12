"use client";

// components/contact/ContactPageClient.tsx
// =========================================================
// Page Contact.
//
// Les six cartes de service mènent toutes à un destinataire réel,
// mais deux adresses seulement s'affichent en clair : contact@ et
// association@. C'est la règle posée dans lib/contacts.ts — une
// adresse publiée en clair finit aspirée par les robots et noyée
// sous le spam. Les quatre autres cartes ouvrent le formulaire avec
// leur motif déjà sélectionné, et le serveur route le message vers
// la bonne boîte à partir de ce motif.
//
// Les portraits sont ceux du bureau, fournis et autorisés. Ceux du
// pack graphique sont fictifs et son README interdit de les
// présenter comme les vrais membres.
// =========================================================

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Clock,
  FileText,
  Handshake,
  Heart,
  HeartHandshake,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import ContactForm from "@/components/forms/ContactForm";
import NewsletterForm from "@/components/forms/NewsletterForm";
import {
  CONTACTS,
  CONTACT_PHONE,
  CONTACT_PHONE_DISPLAY,
  POSTAL_ADDRESS,
} from "@/lib/contacts";

const VALEURS = [
  { icon: MessageCircle, titre: "À votre écoute", texte: "Des réponses claires et personnalisées" },
  { icon: MapPin, titre: "Proximité", texte: "Une association ancrée à Tours" },
  { icon: Users, titre: "Échanges", texte: "Des projets qui se construisent ensemble" },
  { icon: Handshake, titre: "Engagement", texte: "Une culture qui rassemble" },
];

/**
 * Les six services de la maquette.
 *
 * `email` n'est renseigné que pour les deux adresses publiables ;
 * les autres passent par le formulaire via `motif`.
 */
type Service = {
  titre: string;
  texte: string;
  icon: typeof MessageCircle;
  couleur: string;
  /** Renseigné uniquement pour les deux adresses publiables. */
  email: string | null;
  /** Motif pré-sélectionné dans le formulaire, sinon null. */
  motif: string | null;
  /** Destination directe, quand la demande a sa propre page. */
  lien?: string;
  libelleLien?: string;
};

const SERVICES: Service[] = [
  {
    titre: "Contact général",
    texte: "Questions, informations et suggestions.",
    icon: MessageCircle,
    couleur: "#B64B08",
    email: CONTACTS.contact,
    motif: "Question générale",
  },
  {
    titre: "Administration",
    texte: "Courriers, documents et démarches administratives.",
    icon: FileText,
    couleur: "#6B2A10",
    email: null,
    motif: "Démarche administrative",
  },
  {
    titre: "Adhésions",
    texte: "Devenir membre ou gérer son adhésion.",
    icon: Users,
    couleur: "#586F25",
    email: null,
    motif: "Adhésion",
  },
  {
    titre: "Bénévolat",
    texte: "Rejoindre l'équipe et participer aux actions.",
    icon: Heart,
    couleur: "#176B67",
    email: null,
    motif: "Devenir bénévole",
  },
  {
    titre: "Partenariats & Mécénat",
    texte: "Proposer une collaboration ou un soutien.",
    icon: Handshake,
    couleur: "#B64B08",
    email: null,
    motif: null,
    lien: "/partenaires-mecenes",
    libelleLien: "Découvrir",
  },
  {
    titre: "Contact institutionnel",
    texte: "Relations institutionnelles et demandes officielles.",
    icon: Building2,
    couleur: "#082D43",
    email: CONTACTS.general,
    motif: "Question générale",
  },
];

const BUREAU = [
  { nom: "Maud ARON", role: "La Présidente", texte: "Représentation et gouvernance", photo: "/membres-bureau/presidente.jpg" },
  { nom: "Jean VOLCY", role: "Le Coprésident", texte: "Développement des projets", photo: "/membres-bureau/co-president.jpg" },
  { nom: "Stessy ARON VOLCY", role: "La Secrétaire générale", texte: "Administration et coordination", photo: "/membres-bureau/secretaire.jpg" },
  { nom: "Joseph ABENA", role: "Le Trésorier", texte: "Finances et budget", photo: "/membres-bureau/tresorier.jpg" },
];

const IDEES = [
  { icon: Sparkles, titre: "Proposer un atelier", motif: "Proposition d’atelier" },
  { icon: Heart, titre: "Proposer un spectacle", motif: "Proposition d’atelier" },
  { icon: Users, titre: "Intervention pédagogique", motif: "Proposition d’atelier" },
  { icon: Handshake, titre: "Projet collaboratif", motif: "Partenariat / collaboration" },
];

const FAQ = [
  {
    q: "Comment devenir membre de l'association ?",
    r: "L'adhésion se fait depuis la page Devenir membre, ou en nous écrivant avec le motif « Adhésion ». Nous vous indiquons la marche à suivre et le montant de la cotisation en vigueur.",
  },
  {
    q: "Comment devenir bénévole ?",
    r: "Écrivez-nous avec le motif « Devenir bénévole » en précisant vos disponibilités et ce qui vous intéresse. Nous revenons vers vous pour en discuter avant tout engagement.",
  },
  {
    q: "Puis-je proposer un atelier culturel ?",
    r: "Oui. Artistes, artisans, enseignants et passionnés peuvent nous soumettre une proposition. Décrivez votre projet, son public et vos besoins : nous l'étudions avec le bureau.",
  },
  {
    q: "Comment devenir partenaire ou mécène ?",
    r: "La page Partenaires & Mécènes détaille les formes de soutien possibles et la marche à suivre. Vous pouvez aussi nous écrire directement depuis cette page.",
  },
  {
    q: "Dans quel délai vais-je recevoir une réponse ?",
    r: "Nous répondons sous 48 heures ouvrées. Pendant les temps forts de la programmation, ce délai peut être un peu plus long : votre message n'est pas perdu pour autant.",
  },
  {
    q: "Puis-je rencontrer les membres du bureau ?",
    r: "Oui, sur rendez-vous. Contactez-nous au préalable afin de convenir d'une date et d'un lieu qui conviennent à tous.",
  },
  {
    q: "Comment sont utilisées mes données personnelles ?",
    r: "Vos données servent uniquement à traiter votre demande et ne sont jamais transmises à des tiers à des fins commerciales. Le détail figure dans notre politique de confidentialité.",
  },
];

const ENGAGEMENTS = [
  { href: "/devenir-membre", titre: "Adhérer", texte: "Rejoignez notre association", couleur: "#586F25", icon: Users },
  { href: "/devenir-membre#benevolat", titre: "Devenir bénévole", texte: "Partagez vos talents", couleur: "#DB9509", icon: HeartHandshake },
  { href: "/partenaires-mecenes", titre: "Devenir partenaire", texte: "Construisons ensemble", couleur: "#176B67", icon: Handshake },
  { href: "/don", titre: "Faire un don", texte: "Soutenez nos projets", couleur: "#B64B08", icon: Heart },
];

export default function ContactPageClient({
  defaultSubject = "",
}: {
  defaultSubject?: string;
}) {
  const [ouverte, setOuverte] = useState<number | null>(null);

  return (
    <div className="relative ml-[calc(50%-50vw)] mr-[calc(50%-50vw)] -mt-6 mb-[-5rem] overflow-hidden">
      {/* ============ HERO ============ */}
      <section className="relative isolate overflow-hidden bg-[#082D43]">
        <div className="absolute inset-y-0 left-0 z-20 w-9 opacity-90 sm:w-12">
          <Image
            src="/images/contact/ornements/frise-verticale.webp"
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>

        <div className="absolute inset-0 lg:left-[38%]">
          <Image
            src="/images/contact/hero/rencontre-culturelle.webp"
            alt="Membres de l'association en discussion lors d'une rencontre"
            fill
            priority
            sizes="(min-width: 1024px) 62vw, 100vw"
            className="object-cover object-[55%_top]"
          />
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#082D43] via-[#082D43]/92 to-[#082D43]/30 lg:to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-20 mx-auto w-full max-w-6xl px-7 py-14 sm:px-12 sm:py-16">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DB9509]">
              Vwa Kiltirèl — Contact &amp; échanges
            </p>
            <h1 className="titre mt-4 text-4xl font-bold leading-[1.05] text-white sm:text-5xl">
              Chaque rencontre commence par un échange.
            </h1>
            <span className="mt-5 block h-1 w-16 rounded-full bg-[#DB9509]" />
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-white/85">
              Une question, une idée, un projet ou l&apos;envie de vous engager ?
              Notre équipe est à votre écoute pour construire ensemble une
              culture vivante et partagée.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#formulaire"
                className="inline-flex items-center gap-2 rounded-full bg-[#B64B08] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#9b3f06]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Écrivez-nous
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#coordonnees"
                className="inline-flex items-center gap-2 rounded-full border border-white/35 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                Découvrir nos coordonnées
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ============ VALEURS ============ */}
      <section className="border-b border-vwa-dark/8 bg-[#FDF6EA] py-5">
        <ul className="mx-auto flex w-full max-w-6xl flex-wrap justify-center gap-x-6 gap-y-4 px-6 sm:px-10 lg:flex-nowrap lg:justify-between">
          {VALEURS.map(({ icon: Icon, titre, texte }) => (
            <li key={titre} className="flex items-center gap-3">
              <Icon className="h-6 w-6 shrink-0 text-[#B64B08]" aria-hidden="true" />
              <span className="leading-tight">
                <span className="block text-[13.5px] font-bold text-vwa-dark">{titre}</span>
                <span className="block max-w-[15rem] text-[11.5px] text-vwa-dark/65">{texte}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ============ SERVICES ============ */}
      <section className="px-6 pt-12 sm:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="titre text-3xl font-bold text-[#B64B08] sm:text-[2.2rem]">
                Contactez le bon service
              </h2>
              <span className="mt-3 block h-1 w-14 rounded-full bg-[#DB9509]" />
            </div>
            <p className="text-sm text-vwa-dark/70">
              Pour un traitement plus rapide de votre demande, choisissez le
              service concerné.
            </p>
          </div>

          <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {SERVICES.map((service) => (
              <li
                key={service.titre}
                className="flex flex-col overflow-hidden rounded-2xl border border-vwa-dark/8 bg-white shadow-[0_10px_26px_rgba(28,22,18,0.07)]"
              >
                <div
                  className="px-4 py-4 text-white"
                  style={{ backgroundColor: service.couleur }}
                >
                  <service.icon className="h-6 w-6" aria-hidden="true" />
                </div>

                <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
                  <h3 className="titre text-[15px] font-bold leading-tight text-vwa-dark">
                    {service.titre}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-snug text-vwa-dark/65">
                    {service.texte}
                  </p>

                  {service.email && (
                    <a
                      href={`mailto:${service.email}`}
                      className="mt-3 inline-flex items-start gap-1.5 break-all text-[11.5px] text-vwa-primary hover:underline"
                    >
                      <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {service.email}
                    </a>
                  )}

                  <Link
                    href={
                      service.lien ??
                      `/contact?sujet=${encodeURIComponent(service.motif ?? "")}#formulaire`
                    }
                    className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-3 text-xs font-semibold text-white transition hover:opacity-90"
                    style={{ backgroundColor: service.couleur }}
                  >
                    {service.libelleLien ?? "Nous écrire"}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ FORMULAIRE ET COORDONNÉES ============ */}
      <section
        id="formulaire"
        className="scroll-mt-24 px-6 pt-12 sm:px-10"
      >
        <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="grid gap-0 overflow-hidden rounded-3xl border border-vwa-dark/8 bg-white shadow-[0_12px_34px_rgba(28,22,18,0.08)] lg:grid-cols-[180px_1fr]">
            <div className="relative hidden lg:block">
              <Image
                src="/images/contact/images/femme-ecrivant.webp"
                alt=""
                fill
                sizes="180px"
                className="object-cover"
              />
            </div>

            <div className="px-6 py-6 sm:px-7">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B64B08]/10">
                  <Mail className="h-5 w-5 text-[#B64B08]" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="titre text-xl font-bold text-[#B64B08]">
                    Envoyez-nous un message
                  </h2>
                  <p className="text-[12.5px] text-vwa-dark/65">
                    Notre équipe vous répondra sous 48 heures ouvrées.
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <ContactForm defaultSubject={defaultSubject} />
              </div>
            </div>
          </div>

          {/* ============ COORDONNÉES ============ */}
          <div
            id="coordonnees"
            className="relative self-start scroll-mt-24 overflow-hidden rounded-3xl border border-vwa-dark/8 bg-white shadow-[0_12px_34px_rgba(28,22,18,0.08)]"
          >
            <div className="relative aspect-[16/8]">
              <Image
                src="/images/contact/images/tours-loire.webp"
                alt="Vue de Tours et de la Loire"
                fill
                sizes="(min-width: 1024px) 33vw, 100vw"
                className="object-cover"
              />
            </div>

            <div className="relative px-6 py-6">
              <div className="pointer-events-none absolute -right-8 -top-10 hidden h-28 w-28 opacity-70 sm:block">
                <Image
                  src="/images/contact/ornements/hibiscus.webp"
                  alt=""
                  fill
                  sizes="112px"
                  className="object-contain"
                />
              </div>

              <p className="relative text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B64B08]">
                Une association ancrée en Touraine
              </p>
              <h2 className="titre relative mt-2 text-2xl font-bold text-vwa-dark">
                Retrouvez-nous à Tours.
              </h2>

              <dl className="relative mt-5 space-y-4 text-sm">
                <div className="flex gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#B64B08]" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-vwa-dark">
                      Adresse de l&apos;association
                    </dt>
                    <dd className="text-vwa-dark/70">
                      {POSTAL_ADDRESS.street}, {POSTAL_ADDRESS.postalCode}{" "}
                      {POSTAL_ADDRESS.city}, France
                    </dd>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#B64B08]" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-vwa-dark">Téléphone</dt>
                    <dd>
                      <a
                        href={`tel:${CONTACT_PHONE}`}
                        className="text-vwa-dark/70 hover:text-vwa-primary hover:underline"
                      >
                        {CONTACT_PHONE_DISPLAY}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#B64B08]" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-vwa-dark">
                      Adresse institutionnelle
                    </dt>
                    <dd>
                      <a
                        href={`mailto:${CONTACTS.general}`}
                        className="break-all text-vwa-dark/70 hover:text-vwa-primary hover:underline"
                      >
                        {CONTACTS.general}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#B64B08]" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-vwa-dark">
                      Délai de réponse
                    </dt>
                    <dd className="text-vwa-dark/70">Sous 48 heures ouvrées</dd>
                  </div>
                </div>
              </dl>

              <div className="relative mt-5 flex items-start gap-3 rounded-2xl border border-[#DB9509]/35 bg-[#DB9509]/8 px-4 py-3">
                <Users className="mt-0.5 h-5 w-5 shrink-0 text-[#B64B08]" aria-hidden="true" />
                <p className="text-[12.5px] leading-relaxed text-vwa-dark/75">
                  <span className="block font-semibold text-vwa-dark">
                    Rencontres sur rendez-vous
                  </span>
                  Pour tout échange, merci de nous contacter au préalable afin
                  de convenir d&apos;un rendez-vous.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ ÉQUIPE ET IDÉES ============ */}
      <section className="px-6 pt-12 sm:px-10">
        <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-2">
          <div>
            <h2 className="titre text-2xl font-bold text-[#B64B08] sm:text-3xl">
              Notre équipe à votre écoute
            </h2>
            <span className="mt-3 block h-1 w-14 rounded-full bg-[#DB9509]" />
            <p className="mt-3 text-sm text-vwa-dark/70">
              Des interlocuteurs engagés pour faire vivre les projets de Vwa
              Kiltirèl.
            </p>

            <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {BUREAU.map((membre) => (
                <li
                  key={membre.nom}
                  className="overflow-hidden rounded-2xl border border-vwa-dark/8 bg-white shadow-[0_8px_22px_rgba(28,22,18,0.07)]"
                >
                  <div className="relative aspect-square">
                    <Image
                      src={membre.photo}
                      alt={membre.nom}
                      fill
                      sizes="(min-width: 640px) 12vw, 45vw"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="px-3 pb-3 pt-2.5 text-center">
                    <p className="titre text-[13px] font-bold leading-tight text-vwa-dark">
                      {membre.role}
                    </p>
                    <p className="mt-0.5 text-[11.5px] font-medium text-[#B64B08]">
                      {membre.nom}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-vwa-dark/60">
                      {membre.texte}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-vwa-dark/8 bg-white shadow-[0_12px_34px_rgba(28,22,18,0.08)]">
            <div className="grid gap-0 sm:grid-cols-[1fr_150px]">
              <div className="px-6 py-6">
                <h2 className="titre text-xl font-bold text-[#B64B08] sm:text-2xl">
                  Vous avez une idée de projet culturel ?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-vwa-dark/70">
                  Vous êtes artiste, artisan, enseignant, responsable
                  associatif ou simplement passionné de culture ? Proposez-nous
                  vos idées !
                </p>

                <ul className="mt-5 grid grid-cols-2 gap-3">
                  {IDEES.map(({ icon: Icon, titre }) => (
                    <li
                      key={titre}
                      className="flex flex-col items-center gap-2 rounded-2xl border border-vwa-dark/8 bg-[#FDF6EA] px-3 py-3 text-center"
                    >
                      <Icon className="h-6 w-6 text-[#B64B08]" aria-hidden="true" />
                      <span className="text-[12px] font-semibold leading-snug text-vwa-dark">
                        {titre}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/contact?sujet=${encodeURIComponent("Proposition d’atelier")}#formulaire`}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#B64B08] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#9b3f06]"
                >
                  Présenter mon projet
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative hidden sm:block">
                <Image
                  src="/images/contact/images/musiciens-caribeens.webp"
                  alt=""
                  fill
                  sizes="150px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FAQ ET NEWSLETTER ============ */}
      <section className="px-6 pt-12 sm:px-10">
        <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-2">
          <div>
            <h2 className="titre text-2xl font-bold text-[#B64B08] sm:text-3xl">
              Questions fréquentes
            </h2>
            <p className="mt-2 text-sm text-vwa-dark/70">
              Retrouvez rapidement les réponses à vos questions.
            </p>

            <ul className="mt-5 space-y-2.5">
              {FAQ.map((item, i) => {
                const ouvert = ouverte === i;
                return (
                  <li
                    key={item.q}
                    className="overflow-hidden rounded-xl border border-vwa-dark/10 bg-white"
                  >
                    <h3>
                      <button
                        type="button"
                        onClick={() => setOuverte(ouvert ? null : i)}
                        aria-expanded={ouvert}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-[13.5px] font-medium text-vwa-dark transition hover:bg-vwa-dark/[0.03]"
                      >
                        {item.q}
                        {ouvert ? (
                          <Minus className="h-4 w-4 shrink-0 text-[#B64B08]" aria-hidden="true" />
                        ) : (
                          <Plus className="h-4 w-4 shrink-0 text-[#B64B08]" aria-hidden="true" />
                        )}
                      </button>
                    </h3>
                    {ouvert && (
                      <p className="border-t border-vwa-dark/8 px-4 py-3 text-[13px] leading-relaxed text-vwa-dark/72">
                        {item.r}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="relative">
            <div className="pointer-events-none absolute -bottom-8 -right-10 hidden h-32 w-32 opacity-75 lg:block">
              <Image
                src="/images/contact/ornements/palme-verte.webp"
                alt=""
                fill
                sizes="128px"
                className="object-contain"
              />
            </div>
            <div className="relative">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </section>

      {/* ============ ENGAGEMENTS ============ */}
      <section className="px-6 pt-12 sm:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
            <h2 className="titre text-xl font-bold leading-tight text-[#B64B08] lg:w-56 lg:shrink-0">
              Rejoignez l&apos;aventure Vwa Kiltirèl !
            </h2>

            <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ENGAGEMENTS.map(({ href, titre, texte, couleur, icon: Icon }) => (
                <Link
                  key={titre}
                  href={href}
                  className="group flex items-center gap-3 rounded-2xl px-4 py-4 text-white shadow-[0_10px_26px_rgba(28,22,18,0.12)] transition duration-300 hover:-translate-y-1"
                  style={{ backgroundColor: couleur }}
                >
                  <Icon className="h-6 w-6 shrink-0 text-white/90" aria-hidden="true" />
                  <span>
                    <span className="titre block text-sm font-bold leading-snug">
                      {titre}
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-white/85">
                      {texte}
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
