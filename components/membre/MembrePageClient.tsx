"use client";

// components/membre/MembrePageClient.tsx
// =========================================================
// Devenir membre — mise en page.
//
// Les sections suivent la maquette : héros, quatre piliers, pourquoi
// devenir membre, formules et carte de membre, avantages, parcours,
// FAQ, puis appel final. Les couleurs et les dégradés viennent du
// pack (integration/*.css).
//
// Trois règles d'honnêteté tiennent cette page :
//
// 1. Les tarifs affichés sont ceux de la campagne HelloAsso, pas des
//    chiffres de présentation. Voir FORMULES dans membreData.ts.
//
// 2. Les deux boutons « Choisir cette formule » mènent à la même
//    page : les formules n'ont pas d'URL propre sur HelloAsso. La
//    page le dit au lieu de laisser le visiteur le découvrir.
//
// 3. La carte de membre numérique n'existe pas encore. Le bloc est
//    présenté comme un aperçu et ne promet aucune date d'envoi.
//
// Le bloc bénévolat n'est pas dans la maquette : il est ajouté parce
// que l'accueil et la page don pointent vers #benevolat. Le retirer
// casserait ces deux liens.
// =========================================================

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  HandHeart,
  Mail,
  Minus,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import {
  AVANTAGES,
  CARTE_EN_PREPARATION,
  ETAPES,
  FAQ,
  FORMULES,
  HELLOASSO_ADHESION_URL,
  PILIERS,
  RAISONS,
} from "./membreData";

export default function MembrePageClient() {
  const [questionOuverte, setQuestionOuverte] = useState<number | null>(null);

  return (
    <div className="relative ml-[calc(50%-50vw)] mr-[calc(50%-50vw)] -mt-6 mb-[-5rem] overflow-hidden">
      {/* ============ HÉROS ============ */}
      <section className="relative isolate overflow-hidden bg-[#421B10]">
        <div className="absolute inset-y-0 left-0 z-20 w-9 opacity-90 sm:w-12">
          <Image
            src="/images/membre/ornements/frise-verticale.webp"
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>

        <div className="absolute inset-0">
          <Image
            src="/images/membre/hero-membre.webp"
            alt="Membres de l'association réunis lors d'un événement culturel"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[62%_center]"
          />
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#2A1006]/95 via-[#2A1006]/85 to-[#2A1006]/45 lg:via-[#2A1006]/65 lg:to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-20 mx-auto w-full max-w-6xl px-11 py-16 sm:px-14 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DB9509]">
              Vwa Kiltirèl — rejoignez l&apos;aventure
            </p>

            <h1 className="titre mt-4 text-[2.1rem] font-bold leading-[1.06] text-white sm:text-5xl">
              Plus qu&apos;une association.
              <br />
              Une culture qui nous rassemble.
            </h1>

            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-white/85">
              Partagez nos traditions, vivez des expériences culturelles et
              participez à la transmission de nos héritages.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={HELLOASSO_ADHESION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#D8640B] to-[#A43C04] px-6 py-3.5 text-sm font-semibold text-white transition hover:brightness-110"
              >
                Devenir membre
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#avantages"
                className="inline-flex items-center gap-2 rounded-xl border border-white/55 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Nos avantages
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ============ QUATRE PILIERS ============ */}
      <section className="relative border-b border-vwa-dark/10 bg-[#FDF6EA] px-6 py-10 sm:px-10">
        <div
          className="pointer-events-none absolute -right-4 top-4 hidden w-32 opacity-35 lg:block"
          aria-hidden="true"
        >
          <Image
            src="/images/membre/ornements/hibiscus-filigrane.webp"
            alt=""
            width={600}
            height={600}
            className="h-auto w-full"
          />
        </div>

        <ul className="relative mx-auto grid w-full max-w-6xl gap-7 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-[#E6D6BC]">
          {PILIERS.map(({ titre, texte, icone: Icone }) => (
            <li key={titre} className="text-center lg:px-5">
              <Icone
                className="mx-auto h-9 w-9 text-[#B64B08]"
                aria-hidden="true"
              />
              <h2 className="titre mt-3 text-lg font-bold text-[#421B10]">
                {titre}
              </h2>
              <p className="mt-1.5 text-[13px] leading-snug text-vwa-dark/70">
                {texte}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* ============ POURQUOI DEVENIR MEMBRE ============ */}
      <section className="px-6 pt-12 sm:px-10">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,0.68fr)_minmax(0,2fr)] lg:gap-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B64B08]">
              Pourquoi devenir membre ?
            </p>
            <h2 className="titre mt-3 text-3xl font-bold leading-tight text-[#421B10] sm:text-[2.3rem]">
              Vivez pleinement nos cultures.
            </h2>
            <span className="mt-4 block h-1 w-14 rounded-full bg-[#DB9509]" />
            <p className="mt-5 text-[14.5px] leading-relaxed text-vwa-dark/80">
              En devenant membre de Vwa Kiltirèl, vous participez à une
              dynamique culturelle vivante, solidaire et intergénérationnelle.
            </p>
          </div>

          <ul className="grid gap-5 sm:grid-cols-3">
            {RAISONS.map(({ titre, texte, image, alt, icone: Icone }) => (
              <li
                key={titre}
                className="overflow-hidden rounded-[0.9rem] border border-[#E8D8C0] bg-[#FFFCF6] shadow-[0_3px_9px_rgba(66,27,16,0.07)]"
              >
                <div className="relative aspect-[16/9]">
                  <Image
                    src={image}
                    alt={alt}
                    fill
                    sizes="(max-width: 640px) 100vw, 30vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="titre flex items-center gap-2 text-[17px] font-bold text-[#421B10]">
                    <Icone
                      className="h-5 w-5 shrink-0 text-[#B64B08]"
                      aria-hidden="true"
                    />
                    {titre}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-snug text-vwa-dark/70">
                    {texte}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ FORMULES + CARTE DE MEMBRE ============ */}
      <section className="relative mt-12 border-y border-vwa-dark/10 bg-[#FDF6EA] px-6 py-12 sm:px-10">
        <div
          className="pointer-events-none absolute -left-8 top-24 hidden w-40 lg:block"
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

        <div className="relative mx-auto w-full max-w-6xl">
          <div className="text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B64B08]">
              Nos formules d&apos;adhésion
            </p>
            <h2 className="titre mt-3 text-3xl font-bold text-[#421B10] sm:text-[2.3rem]">
              Deux façons de rejoindre l&apos;aventure.
            </h2>
          </div>

          <div className="mt-9 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
            {FORMULES.map(
              ({
                id,
                nom,
                sousTitre,
                montant,
                periode,
                points,
                badge,
                miseEnAvant,
              }) => (
                <article
                  key={id}
                  className={`relative flex flex-col rounded-[1rem] p-6 ${
                    miseEnAvant
                      ? "border border-[#DB9509] bg-gradient-to-br from-[#421B10] to-[#782406] text-[#FBF5EA] shadow-[0_18px_45px_rgba(28,22,18,0.28)]"
                      : "border border-[#DFCFB9] bg-[#FFFCF6] text-[#421B10]"
                  }`}
                >
                  {badge && (
                    <span className="absolute -top-3 right-4 rounded-full bg-[#DB9509] px-3 py-1 text-[10.5px] font-bold leading-tight text-[#2A1006]">
                      {badge}
                    </span>
                  )}

                  <Sparkles
                    className={`h-7 w-7 ${
                      miseEnAvant ? "text-[#DB9509]" : "text-[#586F25]"
                    }`}
                    aria-hidden="true"
                  />

                  <h3 className="titre mt-3 text-center text-2xl font-bold">
                    {nom}
                  </h3>
                  <p
                    className={`text-center text-[13px] ${
                      miseEnAvant ? "text-[#FBF5EA]/75" : "text-vwa-dark/65"
                    }`}
                  >
                    {sousTitre}
                  </p>

                  <p className="titre mt-4 text-center text-[2.6rem] font-bold leading-none">
                    {montant}
                    <span
                      className={`ml-1 text-base font-semibold ${
                        miseEnAvant ? "text-[#FBF5EA]/70" : "text-vwa-dark/55"
                      }`}
                    >
                      / {periode}
                    </span>
                  </p>

                  <span
                    className={`mx-auto mt-5 block h-px w-full ${
                      miseEnAvant ? "bg-white/20" : "bg-[#E8D8C0]"
                    }`}
                  />

                  <ul className="mb-6 mt-5 space-y-2.5">
                    {points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            miseEnAvant ? "text-[#DB9509]" : "text-[#586F25]"
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={`text-[13.5px] leading-snug ${
                            miseEnAvant
                              ? "text-[#FBF5EA]/90"
                              : "text-vwa-dark/80"
                          }`}
                        >
                          {point}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href={HELLOASSO_ADHESION_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    // mt-auto pousse le bouton en bas : les deux
                    // cartes n'ont pas le même nombre de lignes et
                    // leurs boutons doivent rester alignés. Pas de
                    // seconde classe mt-* ici, elles se neutralisent.
                    className={`mt-auto flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
                      miseEnAvant
                        ? "bg-gradient-to-b from-[#D8640B] to-[#A43C04] text-white hover:brightness-110"
                        : "border border-[#DFCFB9] bg-white text-[#421B10] hover:border-[#B64B08]"
                    }`}
                  >
                    Choisir cette formule
                  </a>
                </article>
              ),
            )}

            {/* ---- Carte de membre ---- */}
            <div className="lg:pl-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B64B08]">
                Votre carte de membre
              </p>
              <h3 className="titre mt-3 text-2xl font-bold leading-tight text-[#421B10] sm:text-[1.8rem]">
                Un statut qui a du sens.
              </h3>

              {/* La carte n'est pas encore générée : l'aperçu est
                  annoncé comme tel, sans date d'envoi promise. */}
              <p className="mt-3 text-[13.5px] leading-relaxed text-vwa-dark/75">
                {CARTE_EN_PREPARATION
                  ? "Une carte de membre numérique est en préparation. L'aperçu ci-dessous montre à quoi elle ressemblera ; elle n'est pas encore délivrée."
                  : "Recevez votre carte de membre numérique après validation de votre adhésion."}
              </p>

              <div className="relative mt-5 overflow-hidden rounded-[0.9rem] shadow-[0_16px_38px_rgba(28,22,18,0.25)]">
                <Image
                  src="/images/membre/fond-carte-membre.webp"
                  alt=""
                  width={1200}
                  height={756}
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="h-auto w-full"
                />

                {/* Données volontairement génériques : aucun numéro
                    d'adhérent ni date réels, et le carré du QR est un
                    simple aplat, pas un code scannable. */}
                <div className="absolute inset-0 flex flex-col justify-end p-[6%]">
                  <span className="inline-flex w-fit rounded bg-[#B64B08] px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.18em] text-white sm:text-[10px]">
                    Carte de membre
                  </span>

                  <div className="mt-[4%] flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="titre truncate text-[13px] font-bold text-[#FBF5EA] sm:text-lg">
                        NOM Prénom
                      </p>
                      <div className="mt-[4%] flex gap-5 text-[7.5px] text-[#FBF5EA]/70 sm:text-[10px]">
                        <span>
                          N° d&apos;adhérent
                          <span className="mt-0.5 block font-semibold text-[#FBF5EA]/90">
                            —
                          </span>
                        </span>
                        <span>
                          Formule
                          <span className="mt-0.5 block font-semibold text-[#FBF5EA]/90">
                            —
                          </span>
                        </span>
                      </div>
                    </div>

                    <span
                      className="grid h-[18%] min-h-[38px] w-[18%] min-w-[38px] shrink-0 place-items-center rounded bg-[#FBF5EA]/15 text-[6.5px] font-semibold uppercase tracking-wider text-[#FBF5EA]/55 sm:text-[8px]"
                      aria-hidden="true"
                    >
                      QR
                    </span>
                  </div>
                </div>

                {CARTE_EN_PREPARATION && (
                  // À gauche, le badge recouvrirait le logo imprimé
                  // sur la carte.
                  <span className="absolute right-[5%] top-[6%] rounded-full bg-[#FBF5EA]/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#421B10]">
                    Aperçu — à venir
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Les deux formules partagent la même page HelloAsso. */}
          <p className="mt-6 text-center text-[12px] leading-relaxed text-vwa-dark/60">
            Les deux formules se trouvent sur la même page HelloAsso :
            sélectionnez celle que vous souhaitez une fois arrivé.
          </p>
        </div>
      </section>

      {/* ============ AVANTAGES ============ */}
      <section id="avantages" className="scroll-mt-24 px-6 pt-12 sm:px-10">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,2fr)] lg:items-center lg:gap-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B64B08]">
              Vos avantages membres
            </p>
            <h2 className="titre mt-3 text-3xl font-bold leading-tight text-[#421B10] sm:text-[2.2rem]">
              Profitez d&apos;avantages exclusifs.
            </h2>
            <span className="mt-4 block h-1 w-14 rounded-full bg-[#DB9509]" />
          </div>

          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-[#E6D6BC]">
            {AVANTAGES.map(({ titre, texte, icone: Icone }) => (
              <li key={titre} className="text-center lg:px-4">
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
            ))}
          </ul>
        </div>
      </section>

      {/* ============ PARCOURS ============ */}
      <section className="px-6 pt-12 sm:px-10">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,2fr)] lg:items-center lg:gap-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B64B08]">
              Comment adhérer ?
            </p>
            <h2 className="titre mt-3 text-3xl font-bold leading-tight text-[#421B10] sm:text-[2.2rem]">
              Un parcours simple et rapide.
            </h2>
            <span className="mt-4 block h-1 w-14 rounded-full bg-[#DB9509]" />
          </div>

          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ETAPES.map(({ titre, texte, icone: Icone }, index) => (
              <li key={titre} className="relative flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F5E6CD] text-[#B64B08]">
                  <Icone className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="text-[13px] leading-snug text-vwa-dark/70">
                  <span className="block font-bold text-[#421B10]">
                    {titre}
                  </span>
                  {texte}
                </p>

                {index < ETAPES.length - 1 && (
                  <ArrowRight
                    className="absolute -right-2 top-3 hidden h-4 w-4 text-[#D6BE98] lg:block"
                    aria-hidden="true"
                  />
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section className="px-6 pt-12 sm:px-10">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,2fr)] lg:gap-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B64B08]">
              Questions
            </p>
            <h2 className="titre mt-2 text-3xl font-bold leading-tight text-[#421B10] sm:text-[2.2rem]">
              fréquentes
            </h2>
            <span className="mt-4 block h-1 w-14 rounded-full bg-[#DB9509]" />
          </div>

          <ul className="space-y-2.5">
            {FAQ.map(({ question, reponse }, index) => {
              const ouverte = questionOuverte === index;
              return (
                <li
                  key={question}
                  className="overflow-hidden rounded-[0.7rem] border border-[#DFCFB9] bg-[#FFFCF6]"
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

      {/* ============ BÉNÉVOLAT ============ */}
      {/* Hors maquette : l'accueil et la page don pointent ici. */}
      <section id="benevolat" className="scroll-mt-24 px-6 pt-12 sm:px-10">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-5 rounded-[1rem] border border-[#DFCFB9] bg-[#FFFCF6] p-6 sm:flex-row sm:items-center sm:gap-7 sm:p-7">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EDF1DC] text-[#586F25]">
            <HandHeart className="h-7 w-7" aria-hidden="true" />
          </span>

          <div className="flex-1">
            <h2 className="titre text-2xl font-bold text-[#421B10]">
              Donner un coup de main
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-vwa-dark/75">
              Le bénévolat ne demande ni adhésion ni engagement de durée :
              quelques heures sur un événement, un atelier ou la communication
              suffisent. Écrivez-nous en indiquant ce que vous aimeriez faire et
              vos disponibilités, nous reviendrons vers vous.
            </p>
          </div>

          <Link
            href="/contact?sujet=B%C3%A9n%C3%A9volat"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#586F25]/40 px-5 py-3 text-sm font-semibold text-[#586F25] transition hover:bg-[#586F25]/10"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Proposer mon aide
          </Link>
        </div>
      </section>

      {/* ============ APPEL FINAL ============ */}
      <section className="px-6 pb-14 pt-12 sm:px-10">
        <div className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-[1rem] bg-gradient-to-r from-[#B64B08] to-[#8F2B09] px-6 py-8 sm:px-10">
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
          <div
            className="pointer-events-none absolute -bottom-6 -right-8 hidden w-40 opacity-90 sm:block sm:w-52"
            aria-hidden="true"
          >
            <Image
              src="/images/membre/ornements/feuillage-orange.webp"
              alt=""
              width={635}
              height={376}
              className="h-auto w-full -scale-x-100"
            />
          </div>

          <div className="relative flex flex-col items-center gap-6 text-center sm:px-28 lg:flex-row lg:justify-between lg:px-36 lg:text-left">
            <div>
              <h2 className="titre text-2xl font-bold leading-tight text-white sm:whitespace-nowrap sm:text-[1.9rem]">
                Rejoignez la communauté Vwa Kiltirèl !
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-white/85">
                Ensemble, faisons vivre, rayonner et transmettre nos cultures.
              </p>
            </div>

            <a
              href={HELLOASSO_ADHESION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#B64B08] transition hover:bg-[#FFF3E2]"
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              Devenir membre
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
