"use client";

// components/actualites/ActualitesPageClient.tsx
// =========================================================
// Magazine — présentation.
//
// Trois articles sont publiés à ce jour. Les commandes de la maquette
// sont toutes là (recherche, rubriques, tri, période, grille/liste),
// mais seules les rubriques ayant au moins un article apparaissent en
// pastille : aucun filtre ne peut donner zéro résultat.
//
// Le quatrième article de la maquette (« Le madras ») n'est pas
// affiché : il n'existe pas, et le README du pack demande de ne pas
// publier d'articles ou de dates fictifs. Sa photo reste dans le pack
// source, prête pour le jour où l'article sera écrit.
// =========================================================

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Grid3x3,
  Heart,
  HeartHandshake,
  LayoutList,
  Mail,
  PenLine,
  RotateCcw,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import type { Post } from "@/data/posts";
import NewsletterForm from "@/components/forms/NewsletterForm";
import {
  RUBRIQUES,
  RUBRIQUE_RESUMES,
  formatDate,
} from "@/components/actualites/actualitesData";

const ENGAGEMENTS = [
  { href: "/devenir-membre", title: "Devenir adhérent", text: "Soutenez nos actions.", color: "#B64B08", icon: Users },
  { href: "/devenir-membre#benevolat", title: "Devenir bénévole", text: "Rejoignez nos équipes.", color: "#586F25", icon: HeartHandshake },
  { href: "/partenaires-mecenes", title: "Devenir partenaire", text: "Associez votre structure.", color: "#DB9509", icon: Sparkles },
  { href: "/don", title: "Faire un don", text: "Contribuez à nos projets.", color: "#176B67", icon: Heart },
];

type Tri = "recent" | "ancien";

function ArticleCard({ post, dense = false }: { post: Post; dense?: boolean }) {
  const rubrique = RUBRIQUES.find((r) => r.nom === post.category);

  return (
    <article
      className={`group flex overflow-hidden rounded-2xl border border-vwa-dark/8 bg-white shadow-[0_10px_28px_rgba(28,22,18,0.07)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(28,22,18,0.12)] ${
        dense ? "flex-col sm:flex-row" : "flex-col"
      }`}
    >
      <div
        className={`relative overflow-hidden ${
          dense ? "aspect-[16/10] sm:aspect-auto sm:w-56 sm:shrink-0" : "aspect-[16/10]"
        }`}
      >
        <Image
          src={post.cover}
          alt=""
          fill
          sizes={dense ? "(min-width: 640px) 224px, 100vw" : "(min-width: 1024px) 33vw, 100vw"}
          className="object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        {rubrique && (
          <span
            className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm"
            style={{ backgroundColor: rubrique.couleur }}
          >
            <rubrique.icon className="h-3.5 w-3.5" aria-hidden="true" />
            {post.category}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <h3 className="titre text-[1.3rem] font-bold leading-tight text-[#7E3214]">
          <Link href={`/actualites/${post.slug}`} className="hover:underline">
            {post.title}
          </Link>
        </h3>

        {dense && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-vwa-dark/70">
            {post.excerpt}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 text-xs text-vwa-dark/65">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#DB9509]" aria-hidden="true" />
            {formatDate(post.date)}
          </span>
          {post.readingMinutes && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#DB9509]" aria-hidden="true" />
              {post.readingMinutes} min de lecture
            </span>
          )}
          <Link
            href={`/actualites/${post.slug}`}
            aria-label={`Lire : ${post.title}`}
            // h-10 : 32 px etait trop petit pour etre vise au doigt.
            className="ml-auto flex h-10 w-10 items-center justify-center rounded-full border border-[#DB9509]/50 text-[#A8661F] transition group-hover:bg-[#DB9509] group-hover:text-white"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function ActualitesPageClient({ posts }: { posts: Post[] }) {
  const [query, setQuery] = useState("");
  const [rubrique, setRubrique] = useState("");
  const [tri, setTri] = useState<Tri>("recent");
  const [annee, setAnnee] = useState("");
  const [vue, setVue] = useState<"grille" | "liste">("grille");

  const aLaUne = posts.find((p) => p.isFeatured) ?? posts[0];

  // Rubriques et années réellement représentées : une pastille ne peut
  // donc jamais aboutir à une liste vide.
  const facettes = useMemo(() => {
    const rubriques = RUBRIQUES.map((r) => r.nom).filter((nom) =>
      posts.some((p) => p.category === nom),
    );
    const annees = Array.from(
      new Set(posts.map((p) => p.date.slice(0, 4))),
    ).sort((a, b) => b.localeCompare(a));
    return { rubriques, annees };
  }, [posts]);

  const filtres = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const liste = posts.filter((p) => {
      if (rubrique && p.category !== rubrique) return false;
      if (annee && !p.date.startsWith(annee)) return false;
      if (!needle) return true;
      return [p.title, p.excerpt, p.category, ...p.tags]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
    return liste.sort((a, b) =>
      tri === "recent" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date),
    );
  }, [posts, query, rubrique, annee, tri]);

  const filtresActifs = query !== "" || rubrique !== "" || annee !== "" || tri !== "recent";
  const reset = () => {
    setQuery("");
    setRubrique("");
    setAnnee("");
    setTri("recent");
  };

  const choisirRubrique = (nom: string) => {
    setRubrique(rubrique === nom ? "" : nom);
    document
      .getElementById("articles")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="relative ml-[calc(50%-50vw)] mr-[calc(50%-50vw)] -mt-6 mb-[-5rem] overflow-hidden">
      {/* ============ HERO ============ */}
      <section className="relative isolate overflow-hidden bg-[#082D43]">
        <div className="absolute inset-y-0 left-0 z-20 w-9 opacity-90 sm:w-12">
          <Image
            src="/images/actualites/ornements/frise-verticale.webp"
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>

        <div className="absolute inset-0 lg:left-[42%]">
          <Image
            src="/images/actualites/hero/entretien-transmission.webp"
            alt="Deux membres de l'association en pleine discussion lors d'un entretien"
            fill
            priority
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover object-[60%_top]"
          />
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#082D43] via-[#082D43]/92 to-[#082D43]/30 lg:to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-20 mx-auto w-full max-w-6xl px-7 py-14 sm:px-12 sm:py-18">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DB9509]">
              Actualités — le magazine culturel
            </p>
            <h1 className="titre mt-4 text-4xl font-bold leading-[1.05] text-white sm:text-5xl">
              Nos cultures ont tant à raconter.
            </h1>
            <span className="mt-5 block h-1 w-16 rounded-full bg-[#DB9509]" />
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-white/85">
              Actualités, rencontres, histoires, traditions et coulisses. Suivez
              une association qui fait vivre ses héritages et prépare l&apos;avenir.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#articles"
                className="inline-flex items-center gap-2 rounded-full bg-[#B64B08] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#9b3f06]"
              >
                Découvrir nos articles
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#newsletter"
                className="inline-flex items-center gap-2 rounded-full border border-white/35 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                S&apos;abonner à la newsletter
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ============ BANDEAU DES RUBRIQUES ============ */}
      <section className="border-b border-vwa-dark/8 bg-[#FBF5EA] py-5">
        {/* gap resserré et libellés compacts : à gap-7, les six
            rubriques basculaient sur deux lignes dès 1440 px. */}
        <ul className="mx-auto flex w-full max-w-6xl flex-wrap justify-center gap-x-4 gap-y-4 px-6 sm:px-10 lg:flex-nowrap lg:justify-between lg:gap-x-3">
          {RUBRIQUE_RESUMES.map(({ nom, resume }) => {
            const r = RUBRIQUES.find((x) => x.nom === nom)!;
            return (
              <li key={nom} className="flex items-center gap-2">
                <r.icon
                  className="h-5 w-5 shrink-0 text-[#B64B08]"
                  aria-hidden="true"
                />
                <span className="leading-tight">
                  <span className="block whitespace-nowrap text-[12.5px] font-semibold text-vwa-dark">
                    {nom}
                  </span>
                  <span className="block text-[10.5px] text-vwa-dark/60">
                    {resume}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ============ À LA UNE ============ */}
      {aLaUne && (
        <section className="relative px-6 pt-10 sm:px-10">
          <div className="mx-auto w-full max-w-6xl">
            <div className="relative overflow-hidden rounded-3xl border border-vwa-dark/8 bg-white shadow-[0_14px_40px_rgba(28,22,18,0.08)]">
              {/* En bas à droite : en haut, la fleur recouvrait la fin
                  du titre de l'article à la une. */}
              <div className="pointer-events-none absolute -bottom-7 -right-8 z-0 hidden h-32 w-32 opacity-70 lg:block">
                <Image
                  src="/images/actualites/ornements/hibiscus.webp"
                  alt=""
                  fill
                  sizes="144px"
                  className="object-contain"
                />
              </div>

              <div className="relative z-10 grid gap-0 lg:grid-cols-[1.05fr_1fr]">
                <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-[300px]">
                  <Image
                    src={aLaUne.cover}
                    alt=""
                    fill
                    priority
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-col justify-center px-7 py-7 lg:pr-12">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#B64B08] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    À la une — {aLaUne.category}
                  </span>

                  <h2 className="titre mt-4 text-2xl font-bold leading-tight text-[#7E3214] sm:text-[1.75rem]">
                    {aLaUne.title}
                  </h2>

                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-vwa-dark/65">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#DB9509]" aria-hidden="true" />
                      {formatDate(aLaUne.date)}
                    </span>
                    {aLaUne.readingMinutes && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#DB9509]" aria-hidden="true" />
                        {aLaUne.readingMinutes} min de lecture
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-vwa-dark/72">
                    {aLaUne.excerpt}
                  </p>

                  <Link
                    href={`/actualites/${aLaUne.slug}`}
                    className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-[#B64B08] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#9b3f06]"
                  >
                    Lire l&apos;article complet
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ============ EXPLORER ============ */}
      <section id="articles" className="scroll-mt-24 px-6 pt-14 sm:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="titre text-3xl font-bold text-[#B64B08] sm:text-[2.2rem]">
                Explorer nos actualités
              </h2>
              <span className="mt-3 block h-1 w-14 rounded-full bg-[#DB9509]" />
            </div>
            <p className="text-sm text-vwa-dark/70">
              Recherchez, filtrez et suivez toute l&apos;actualité de Vwa Kiltirèl.
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="relative block flex-1">
              <span className="sr-only">Rechercher un article, un sujet, une rencontre</span>
              <Search
                className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-vwa-dark/35"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher un article, un sujet, une rencontre…"
                style={{ paddingLeft: "3.25rem" }}
                className="w-full rounded-full border border-vwa-dark/12 bg-white py-3 pr-5 text-sm text-vwa-dark shadow-sm outline-none transition placeholder:text-vwa-dark/40 focus:border-[#DB9509]/70 focus:ring-2 focus:ring-[#DB9509]/25"
              />
            </label>

            <div className="flex shrink-0 gap-2">
              {(["grille", "liste"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVue(v)}
                  aria-pressed={vue === v}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-medium transition ${
                    vue === v
                      ? "bg-[#B64B08] text-white"
                      : "border border-vwa-dark/12 bg-white text-vwa-dark/75 hover:border-[#B64B08]/40"
                  }`}
                >
                  {v === "grille" ? (
                    <Grid3x3 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <LayoutList className="h-4 w-4" aria-hidden="true" />
                  )}
                  {v === "grille" ? "Grille" : "Liste"}
                </button>
              ))}
            </div>
          </div>

          {/* Rubriques — seules celles qui ont au moins un article. */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <span className="text-sm font-semibold text-vwa-dark/75">
              Filtrer par rubrique :
            </span>
            <button
              type="button"
              onClick={() => setRubrique("")}
              aria-pressed={rubrique === ""}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition ${
                rubrique === ""
                  ? "bg-[#B64B08] text-white"
                  : "border border-vwa-dark/12 bg-white text-vwa-dark/75 hover:border-[#B64B08]/40"
              }`}
            >
              <Grid3x3 className="h-4 w-4" aria-hidden="true" />
              Tous les articles
            </button>
            {facettes.rubriques.map((nom) => {
              const r = RUBRIQUES.find((x) => x.nom === nom)!;
              return (
                <button
                  key={nom}
                  type="button"
                  onClick={() => setRubrique(rubrique === nom ? "" : nom)}
                  aria-pressed={rubrique === nom}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition ${
                    rubrique === nom
                      ? "bg-[#B64B08] text-white"
                      : "border border-vwa-dark/12 bg-white text-vwa-dark/75 hover:border-[#B64B08]/40"
                  }`}
                >
                  <r.icon className="h-4 w-4" aria-hidden="true" />
                  {nom}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 rounded-full border border-vwa-dark/12 bg-white px-4 py-2">
              <span className="text-sm text-vwa-dark/70">Trier par :</span>
              <select
                value={tri}
                onChange={(e) => setTri(e.target.value as Tri)}
                className="cursor-pointer appearance-none bg-transparent text-sm font-medium text-vwa-dark outline-none"
              >
                <option value="recent">Les plus récents</option>
                <option value="ancien">Les plus anciens</option>
              </select>
            </label>

            <label className="inline-flex items-center gap-2 rounded-full border border-vwa-dark/12 bg-white px-4 py-2">
              <Calendar className="h-4 w-4 text-vwa-dark/45" aria-hidden="true" />
              <span className="sr-only">Filtrer par année</span>
              <select
                value={annee}
                onChange={(e) => setAnnee(e.target.value)}
                className="cursor-pointer appearance-none bg-transparent text-sm font-medium text-vwa-dark outline-none"
              >
                <option value="">Toutes les dates</option>
                {facettes.annees.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={reset}
              disabled={!filtresActifs}
              className="ml-auto inline-flex items-center gap-2 rounded-full border border-vwa-dark/12 bg-white px-4 py-2.5 text-sm font-medium text-vwa-dark/75 transition enabled:hover:border-[#B64B08]/40 disabled:cursor-default disabled:opacity-45"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Réinitialiser les filtres
            </button>
          </div>

          {/* ============ ARTICLES ============ */}
          <div className="mt-9">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h3 className="titre text-2xl font-bold text-[#B64B08]">
                {rubrique || query || annee ? "Résultats" : "Les derniers articles"}
              </h3>
              <p className="text-sm text-vwa-dark/60" aria-live="polite">
                {filtres.length} article{filtres.length > 1 ? "s" : ""}
                {filtres.length !== posts.length && ` sur ${posts.length}`}
              </p>
            </div>

            {filtres.length > 0 ? (
              <div
                className={
                  vue === "grille"
                    ? "mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                    : "mt-5 flex flex-col gap-4"
                }
              >
                {filtres.map((post) => (
                  <ArticleCard
                    key={post.slug}
                    post={post}
                    dense={vue === "liste"}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-dashed border-vwa-dark/15 bg-white/70 px-6 py-12 text-center">
                <p className="titre text-lg font-bold text-vwa-dark">
                  Aucun article ne correspond à cette recherche.
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#B64B08] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9b3f06]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ============ RUBRIQUES ============ */}
      <section className="px-6 pt-14 sm:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="titre text-3xl font-bold text-[#B64B08] sm:text-[2.2rem]">
                Nos grands dossiers
              </h2>
              <span className="mt-3 block h-1 w-14 rounded-full bg-[#DB9509]" />
            </div>
            <p className="max-w-md text-sm text-vwa-dark/70">
              Approfondissez les thématiques qui font vivre nos cultures.
            </p>
          </div>

          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RUBRIQUES.map((r) => {
              const nb = posts.filter((p) => p.category === r.nom).length;
              const contenu = (
                <>
                  <Image
                    src={r.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span
                    className="absolute inset-x-0 bottom-0 flex items-end gap-3 px-4 pb-3.5 pt-8"
                    style={{
                      background: `linear-gradient(to top, ${r.couleur}FA 0%, ${r.couleur}E6 45%, ${r.couleur}99 75%, transparent 100%)`,
                    }}
                  >
                    <r.icon
                      className="mb-0.5 h-5 w-5 shrink-0 text-white"
                      aria-hidden="true"
                    />
                    <span className="flex-1 text-white">
                      <span className="titre block text-[15px] font-bold leading-tight">
                        {r.nom}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] leading-snug text-white/85">
                        {r.description}
                      </span>
                    </span>
                    {nb > 0 ? (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/22 text-white transition group-hover:bg-white/35">
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-white/90">
                        À venir
                      </span>
                    )}
                  </span>
                </>
              );

              return (
                <li key={r.nom}>
                  {nb > 0 ? (
                    <button
                      type="button"
                      onClick={() => choisirRubrique(r.nom)}
                      className="group relative block aspect-[16/7] w-full overflow-hidden rounded-2xl text-left shadow-[0_10px_26px_rgba(28,22,18,0.1)] transition duration-300 hover:-translate-y-1"
                    >
                      {contenu}
                    </button>
                  ) : (
                    /* Sans article, la carte annonce la rubrique mais
                       ne se laisse pas cliquer : un filtre qui ne
                       renvoie rien est une impasse. */
                    <div className="group relative block aspect-[16/7] w-full overflow-hidden rounded-2xl shadow-[0_10px_26px_rgba(28,22,18,0.1)]">
                      {contenu}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ============ PROPOSER UN ARTICLE ============ */}
      <section className="px-6 pt-14 sm:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="relative isolate overflow-hidden rounded-3xl border border-vwa-dark/8 bg-[#FBF5EA]">
            <div className="grid gap-0 lg:grid-cols-[0.8fr_1.2fr]">
              <div className="relative aspect-[16/9] overflow-hidden lg:aspect-auto lg:min-h-[180px]">
                <Image
                  src="/images/actualites/bannieres/proposer-un-article.webp"
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 35vw, 100vw"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-col justify-center px-7 py-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B64B08]">
                  Partagez vos histoires
                </p>
                <h2 className="titre mt-2 text-2xl font-bold text-vwa-dark">
                  Vous avez une histoire à raconter ?
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-vwa-dark/70">
                  Une rencontre, une tradition, un témoignage, un projet ?
                  Proposez un sujet ou un article à notre rédaction.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/contact?sujet=article"
                    className="inline-flex items-center gap-2 rounded-full bg-[#B64B08] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#9b3f06]"
                  >
                    <PenLine className="h-4 w-4" aria-hidden="true" />
                    Proposer un article
                  </Link>
                  <Link
                    href="/association"
                    className="inline-flex items-center gap-2 rounded-full border border-[#DB9509]/60 px-5 py-3 text-sm font-semibold text-[#A8661F] transition hover:bg-[#DB9509] hover:text-white"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    En savoir plus
                  </Link>
                </div>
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
              src="/images/actualites/ornements/feuillage-orange.webp"
              alt=""
              fill
              sizes="144px"
              className="object-contain object-bottom"
            />
          </div>
          <div className="pointer-events-none absolute -right-14 -top-10 hidden h-32 w-32 opacity-75 lg:block">
            <Image
              src="/images/actualites/ornements/palme-verte.webp"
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
              Soutenez et participez à l&apos;aventure Vwa Kiltirèl.
            </h2>

            <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ENGAGEMENTS.map(({ href, title, text, color, icon: Icon }) => (
                <Link
                  key={title}
                  href={href}
                  className="group flex items-center gap-3 rounded-2xl px-4 py-4 text-white shadow-[0_10px_26px_rgba(28,22,18,0.12)] transition duration-300 hover:-translate-y-1"
                  style={{ backgroundColor: color }}
                >
                  <Icon className="h-6 w-6 shrink-0 text-white/90" aria-hidden="true" />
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
