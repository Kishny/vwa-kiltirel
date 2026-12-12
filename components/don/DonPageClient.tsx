"use client";

// components/don/DonPageClient.tsx
// =========================================================
// Page don — mise en page.
//
// Les sections suivent la maquette : héros, module de don + usages,
// projets, confiance, bandeau du don mensuel, FAQ, appel final.
// Les dégradés et les couleurs viennent du pack
// (integration/*.css), convertis en classes du projet.
//
// Deux règles d'honnêteté tiennent cette page :
//
// 1. Le module de don ne prétend jamais transmettre le montant à
//    HelloAsso. Il n'en a pas le moyen : la campagne n'accepte pas
//    de montant en paramètre d'URL. Le choix fait ici est donc
//    présenté comme un repère, et la ligne sous le bouton dit que
//    le montant se confirme sur HelloAsso.
//
// 2. Aucune promesse fiscale. Voir MENTION_FISCALE dans donData.ts.
//
// Les sections sans fond propre laissent voir le filigrane du site.
// =========================================================

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  Eye,
  HandHeart,
  Heart,
  Info,
  Lock,
  MapPin,
  Minus,
  Plus,
  Repeat,
  ShieldCheck,
} from "lucide-react";
import type { PublicEvent } from "@/lib/events-repository";
import {
  EVENT_CARD_PHOTOS,
  categoryColor,
} from "@/components/events/constants/eventPresentation";
import {
  FAQ,
  GARANTIES,
  HELLOASSO_DON_URL,
  JOUR_PRELEVEMENT,
  MENTION_FISCALE,
  MONTANTS,
  USAGES,
  type Frequence,
} from "./donData";

/** Pictogrammes du bandeau « Votre confiance », dans l'ordre. */
const ICONES_GARANTIES = [ShieldCheck, Eye, Heart, MapPin];

/** Photo paysage de l'événement, avec repli sur son affiche. */
function photoProjet(event: PublicEvent): string {
  return EVENT_CARD_PHOTOS[event.slug] ?? event.image;
}

export default function DonPageClient({ projets }: { projets: PublicEvent[] }) {
  const [frequence, setFrequence] = useState<Frequence>("ponctuel");
  const [montant, setMontant] = useState<number | null>(100);
  const [libre, setLibre] = useState("");
  const [questionOuverte, setQuestionOuverte] = useState<number | null>(null);

  const montants = MONTANTS[frequence];

  // Le montant libre, dès qu'il est renseigné, l'emporte sur la
  // pastille sélectionnée : c'est ce que le donateur vient de taper.
  const montantLibre = Number(libre.replace(",", "."));
  const contribution =
    libre.trim() !== "" && Number.isFinite(montantLibre) && montantLibre > 0
      ? montantLibre
      : montant;

  const changerFrequence = (suivante: Frequence) => {
    setFrequence(suivante);
    // Les deux séries de montants n'ont rien en commun : garder
    // « 150 € » en passant au mensuel afficherait un montant que
    // HelloAsso ne propose pas.
    setMontant(MONTANTS[suivante][2].valeur);
    setLibre("");
  };

  const formaterEuros = (valeur: number) =>
    Number.isInteger(valeur) ? `${valeur} €` : `${valeur.toFixed(2)} €`;

  return (
    <div className="relative ml-[calc(50%-50vw)] mr-[calc(50%-50vw)] -mt-6 mb-[-5rem] overflow-hidden">
      {/* ============ HÉROS ============ */}
      <section className="relative isolate overflow-hidden bg-[#35170C]">
        <div className="absolute inset-y-0 left-0 z-20 w-9 opacity-90 sm:w-12">
          <Image
            src="/images/don/ornements/frise-verticale.webp"
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>

        {/* Deux cadrages, comme le prévoit le pack : le panoramique
            est trop large pour un écran de téléphone, où il ne
            resterait qu'un fragment du geste de tissage. */}
        <div className="absolute inset-0">
          <Image
            src="/images/don/hero-panoramique.webp"
            alt="Transmission d'un savoir-faire entre une aînée et un enfant"
            fill
            priority
            sizes="(max-width: 639px) 1px, 100vw"
            className="hidden object-cover object-[65%_center] sm:block"
          />
          <Image
            src="/images/don/hero-mobile.webp"
            alt="Transmission d'un savoir-faire entre une aînée et un enfant"
            fill
            priority
            sizes="(min-width: 640px) 1px, 100vw"
            className="object-cover object-[60%_center] sm:hidden"
          />
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#35170C]/95 via-[#35170C]/85 to-[#35170C]/50 lg:via-[#35170C]/70 lg:to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-20 mx-auto w-full max-w-6xl px-11 py-16 sm:px-14 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DB9509]">
              Vwa Kiltirèl — ensemble pour la culture
            </p>

            <h1 className="titre mt-4 text-[2.1rem] font-bold leading-[1.06] text-white sm:text-5xl">
              Un don aujourd&apos;hui.
              <br />
              Un héritage pour demain.
            </h1>

            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-white/85">
              Aidez-nous à préserver nos traditions, transmettre nos
              savoir-faire et faire vivre nos cultures auprès des générations
              futures.
            </p>

            <a
              href={HELLOASSO_DON_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#C65208] to-[#A73503] px-6 py-3.5 text-sm font-semibold text-white transition hover:brightness-110"
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              Faire un don
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* ============ MODULE DE DON + USAGES ============ */}
      <section className="relative px-6 pt-12 sm:px-10">
        {/* Filigrane d'hibiscus de la maquette, derrière la colonne
            de droite. Purement décoratif — et discret : le filigrane
            du site passe déjà au même endroit, deux motifs à pleine
            intensité rendraient le texte pénible à lire. */}
        <div
          className="pointer-events-none absolute -right-6 top-16 hidden w-40 opacity-35 lg:block"
          aria-hidden="true"
        >
          <Image
            src="/images/don/ornements/hibiscus-filigrane.webp"
            alt=""
            width={430}
            height={501}
            className="h-auto w-full"
          />
        </div>

        <div className="relative mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-2 lg:gap-14">
          {/* ---- Colonne gauche : module de don ---- */}
          <div>
            <div className="flex items-start gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#F5E6CD] text-[#B64B08]">
                <HandHeart className="h-7 w-7" aria-hidden="true" />
              </span>
              <div>
                <h2 className="titre text-3xl font-bold leading-tight text-[#421B10] sm:text-[2.2rem]">
                  Je soutiens Vwa Kiltirèl
                </h2>
                <p className="mt-1.5 text-[14.5px] text-vwa-dark/70">
                  Chaque geste compte, quel que soit son montant.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-[1rem] border border-[#E8D8C0] bg-[#FFFAF1] p-5 shadow-[0_3px_9px_rgba(66,27,16,0.07)] sm:p-6">
              {/* Sélecteur de fréquence : les deux options existent
                  réellement sur le formulaire HelloAsso. */}
              <div
                role="radiogroup"
                aria-label="Fréquence du don"
                className="flex rounded-xl bg-[#F1E4D2] p-1"
              >
                {(["ponctuel", "mensuel"] as Frequence[]).map((valeur) => (
                  <button
                    key={valeur}
                    type="button"
                    role="radio"
                    aria-checked={frequence === valeur}
                    onClick={() => changerFrequence(valeur)}
                    className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                      frequence === valeur
                        ? "bg-gradient-to-b from-[#C65208] to-[#A73503] text-white shadow-sm"
                        : "text-vwa-dark/70 hover:text-[#421B10]"
                    }`}
                  >
                    {valeur === "ponctuel" ? "Don ponctuel" : "Don mensuel"}
                  </button>
                ))}
              </div>

              <p className="mt-5 text-[13px] font-medium text-vwa-dark/70">
                Choisissez le montant de votre don
              </p>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {montants.map(({ valeur, populaire }) => {
                  const actif = libre.trim() === "" && montant === valeur;
                  return (
                    <button
                      key={valeur}
                      type="button"
                      aria-pressed={actif}
                      onClick={() => {
                        setMontant(valeur);
                        setLibre("");
                      }}
                      className={`relative rounded-xl border px-3 py-3.5 text-lg font-bold transition ${
                        actif
                          ? "border-transparent bg-gradient-to-b from-[#C65208] to-[#A73503] text-white"
                          : "border-[#E2CFAE] bg-white text-[#421B10] hover:border-[#C65208]/50"
                      }`}
                    >
                      {valeur} €
                      {populaire && (
                        <span
                          className={`mt-0.5 block text-[9.5px] font-semibold uppercase tracking-[0.1em] ${
                            actif ? "text-white/80" : "text-[#B64B08]"
                          }`}
                        >
                          Populaire
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <label className="mt-3 flex items-center gap-3 rounded-xl border border-[#E2CFAE] bg-white px-4 py-3">
                <span className="text-[13.5px] font-medium text-vwa-dark/75">
                  Je choisis un montant libre
                </span>
                <input
                  type="number"
                  min={1}
                  step="1"
                  inputMode="decimal"
                  value={libre}
                  onChange={(event) => setLibre(event.target.value)}
                  placeholder="—"
                  aria-label="Montant libre en euros"
                  className="ml-auto w-24 rounded-lg border border-[#E2CFAE] px-3 py-1.5 text-right text-sm font-semibold text-[#421B10] outline-none focus:border-[#C65208]"
                />
                <span className="text-sm font-semibold text-vwa-dark/60">€</span>
              </label>

              <div className="mt-5 flex items-baseline justify-between border-t border-[#EADBC4] pt-4">
                <span className="text-[14.5px] font-semibold text-[#421B10]">
                  Votre contribution
                </span>
                <span className="titre text-2xl font-bold text-[#B64B08]">
                  {contribution ? formaterEuros(contribution) : "—"}
                  {frequence === "mensuel" && contribution ? (
                    <span className="ml-1 text-sm font-semibold text-vwa-dark/60">
                      / mois
                    </span>
                  ) : null}
                </span>
              </div>

              <a
                href={HELLOASSO_DON_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#C65208] to-[#A73503] px-5 py-3.5 text-sm font-bold text-white transition hover:brightness-110"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Accéder à HelloAsso
              </a>

              {/* Le montant choisi ici ne peut pas être transmis :
                  autant le dire avant le clic plutôt que de laisser
                  le donateur le découvrir sur HelloAsso. */}
              <p className="mt-3 text-center text-[11.5px] leading-relaxed text-vwa-dark/60">
                {frequence === "mensuel"
                  ? `Sur HelloAsso, choisissez l'onglet « Don mensuel », puis confirmez votre montant. Prélèvement le ${JOUR_PRELEVEMENT} de chaque mois, interrompable à tout moment.`
                  : "Le montant est à confirmer sur la page HelloAsso, qui accepte aussi un montant libre."}
              </p>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11.5px] font-medium text-vwa-dark/60">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Paiement sécurisé via HelloAsso
              </p>
            </div>
          </div>

          {/* ---- Colonne droite : à quoi servent les dons ---- */}
          <div>
            <h2 className="titre text-3xl font-bold leading-tight text-[#421B10] sm:text-[2.2rem]">
              À quoi servent vos dons ?
            </h2>
            <span className="mt-4 block h-1 w-14 rounded-full bg-[#DB9509]" />
            <p className="mt-5 text-[14.5px] text-vwa-dark/75">
              Votre soutien nous permet de :
            </p>

            <ul className="mt-6 space-y-5">
              {USAGES.map(({ titre, texte, icone: Icone }) => (
                <li key={titre} className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F5E6CD] text-[#B64B08]">
                    <Icone className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="titre text-lg font-bold text-[#7E3214]">
                      {titre}
                    </h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-vwa-dark/75">
                      {texte}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ============ PROJETS ============ */}
      {projets.length > 0 && (
        <section className="px-6 pt-14 sm:px-10">
          <div className="mx-auto w-full max-w-6xl">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="titre text-3xl font-bold text-[#7E3214] sm:text-[2.4rem]">
                Nos projets culturels 2027
              </h2>
              <p className="max-w-md text-[14px] leading-relaxed text-vwa-dark/70">
                Des rendez-vous culturels et intergénérationnels pour célébrer
                et transmettre nos héritages.
              </p>
            </div>
            <span className="mt-4 block h-1 w-14 rounded-full bg-[#DB9509]" />

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projets.map((projet) => (
                <Link
                  key={projet.slug}
                  href={`/evenements/${projet.slug}`}
                  className="group flex flex-col overflow-hidden rounded-[0.9rem] border border-[#E8D8C0] bg-[#FFFAF1] shadow-[0_3px_9px_rgba(66,27,16,0.07)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(66,27,16,0.16)]"
                >
                  <div className="relative aspect-[3/1]">
                    <Image
                      src={photoProjet(projet)}
                      alt={projet.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex flex-1 items-end justify-between gap-3 p-4">
                    <div>
                      {/* La maquette écrit « PROJET PRÉVISIONNEL 2027 »
                          sur les trois cartes ; la catégorie réelle de
                          l'événement est plus informative et vient de
                          la base. */}
                      <span
                        className="text-[10.5px] font-bold uppercase tracking-[0.12em]"
                        style={{ color: categoryColor(projet.category) }}
                      >
                        Projet prévisionnel 2027
                      </span>
                      <h3 className="titre mt-1 text-xl font-bold leading-snug text-[#421B10]">
                        {projet.title}
                      </h3>
                      <p className="mt-1 text-[13px] leading-snug text-vwa-dark/70">
                        {projet.shortDescription ?? projet.category}
                      </p>
                    </div>

                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E2CFAE] text-[#B64B08] transition group-hover:border-[#B64B08]">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ CONFIANCE ============ */}
      <section className="px-6 pt-14 sm:px-10">
        <div className="mx-auto w-full max-w-6xl rounded-[1rem] border border-[#EADBC4] bg-[#F5E6CD] px-6 py-7 sm:px-8">
          <div className="grid items-center gap-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,2.4fr)]">
            <h2 className="titre text-2xl font-bold leading-tight text-[#421B10] sm:text-[1.9rem]">
              Votre confiance,
              <br className="hidden sm:block" /> notre engagement.
            </h2>

            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-[#E0CBA8]">
              {GARANTIES.map(({ titre, texte }, index) => {
                const Icone = ICONES_GARANTIES[index] ?? ShieldCheck;
                return (
                  <li
                    key={titre}
                    className="text-center lg:px-4 lg:first:pl-0 lg:last:pr-0"
                  >
                    <Icone
                      className="mx-auto h-7 w-7 text-[#B64B08]"
                      aria-hidden="true"
                    />
                    <h3 className="mt-2.5 text-[14px] font-bold text-[#421B10]">
                      {titre}
                    </h3>
                    <p className="mt-1 text-[12.5px] leading-snug text-vwa-dark/70">
                      {texte}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* ============ DON MENSUEL ============ */}
      <section className="px-6 pt-8 sm:px-10">
        <div className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-[1rem] bg-[#465509]">
          <div className="absolute inset-0">
            <Image
              src="/images/don/mensuel-banniere.webp"
              alt=""
              fill
              sizes="(max-width: 639px) 1px, (min-width: 1152px) 1152px, 100vw"
              className="hidden object-cover object-left sm:block"
            />
            <Image
              src="/images/don/mensuel-mobile.webp"
              alt=""
              fill
              sizes="(min-width: 640px) 1px, 100vw"
              className="object-cover object-center sm:hidden"
            />
          </div>
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#384606]/90 via-[#384606]/70 to-[#465509]/90 sm:from-[#384606]/20 sm:via-[#465509]/75 sm:to-[#465509]"
            aria-hidden="true"
          />

          <div className="relative px-6 py-8 text-white sm:px-10 sm:py-10 sm:pl-[46%]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DDE9A6]">
              Un engagement durable
            </p>
            <h2 className="titre mt-3 text-2xl font-bold leading-tight sm:text-[2.1rem]">
              Devenez gardien de nos héritages.
            </h2>
            <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-white/85">
              En choisissant un don mensuel, vous nous aidez à préparer nos
              projets et à inscrire nos actions culturelles dans la durée.
            </p>

            <a
              href={HELLOASSO_DON_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/55 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Repeat className="h-4 w-4" aria-hidden="true" />
              Devenir donateur régulier
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            {/* L'onglet mensuel de HelloAsso n'a pas d'URL propre :
                on ne peut pas y envoyer directement. */}
            <p className="mt-3 text-[11.5px] leading-relaxed text-white/70">
              Sur HelloAsso, sélectionnez l&apos;onglet « Don mensuel ».
              Prélèvement le {JOUR_PRELEVEMENT} de chaque mois, arrêtable quand
              vous le souhaitez.
            </p>
          </div>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section className="px-6 pt-14 sm:px-10">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)] lg:gap-12">
          <div>
            <h2 className="titre text-3xl font-bold leading-tight text-[#7E3214] sm:text-[2.4rem]">
              Questions fréquentes
            </h2>
            <span className="mt-4 block h-1 w-14 rounded-full bg-[#DB9509]" />
            <p className="mt-5 text-[14.5px] leading-relaxed text-vwa-dark/75">
              Les réponses aux questions les plus courantes sur les dons à Vwa
              Kiltirèl.
            </p>

            <div className="mt-7 flex items-start gap-3 rounded-[0.9rem] border border-[#E8D8C0] bg-[#FDF3DE] p-4">
              <Info
                className="mt-0.5 h-5 w-5 shrink-0 text-[#B64B08]"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-[13.5px] font-bold text-[#421B10]">
                  Information relative aux dons
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-vwa-dark/75">
                  {MENTION_FISCALE}
                </p>
              </div>
            </div>
          </div>

          <ul className="space-y-2.5">
            {FAQ.map(({ question, reponse }, index) => {
              const ouverte = questionOuverte === index;
              return (
                <li
                  key={question}
                  className="overflow-hidden rounded-[0.7rem] border border-[#E8D8C0] bg-[#FFFAF1]"
                >
                  <button
                    type="button"
                    aria-expanded={ouverte}
                    onClick={() => setQuestionOuverte(ouverte ? null : index)}
                    className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left"
                  >
                    <span className="text-[13.5px] font-semibold text-[#421B10]">
                      {question}
                    </span>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F1E4D2] text-[#B64B08]">
                      {ouverte ? (
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {ouverte && (
                    <p className="border-t border-[#EFE2CE] px-4 py-3.5 text-[13px] leading-relaxed text-vwa-dark/80">
                      {reponse}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ============ APPEL FINAL ============ */}
      <section className="px-6 pb-14 pt-12 sm:px-10">
        <div className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-[1rem] bg-gradient-to-r from-[#B64B08] to-[#8F2B09] px-6 py-8 sm:px-10">
          <div
            className="pointer-events-none absolute -bottom-6 -left-6 w-44 opacity-90 sm:w-56"
            aria-hidden="true"
          >
            <Image
              src="/images/don/ornements/hibiscus.webp"
              alt=""
              width={607}
              height={364}
              className="h-auto w-full"
            />
          </div>

          <div className="relative flex flex-col items-center gap-6 text-center sm:pl-40 lg:flex-row lg:justify-between lg:text-left">
            <div>
              <h2 className="titre text-2xl font-bold text-white sm:text-[2rem]">
                Soutenez nos actions culturelles !
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-white/85">
                Ensemble, faisons vivre, rayonner et transmettre nos cultures.
              </p>
            </div>

            <a
              href={HELLOASSO_DON_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#B64B08] transition hover:bg-[#FFF3E2]"
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              Faire un don
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
