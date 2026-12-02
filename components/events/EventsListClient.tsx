"use client";

import { useMemo, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import type { PublicEvent } from "@/lib/events-repository";
import {
  MapPin,
  Ticket,
  CalendarDays,
  ArrowRight,
  Camera,
  Sparkles,
  Heart,
  Users,
  Compass,
  Music,
  Palette,
  Coffee,
} from "lucide-react";

// Mapping des catégories vers des icônes
const categoryIcons: Record<string, React.ReactNode> = {
  Atelier: <Palette className="h-3.5 w-3.5" />,
  "Soirée culturelle": <Music className="h-3.5 w-3.5" />,
  Rencontre: <Users className="h-3.5 w-3.5" />,
  "Bien-être": <Heart className="h-3.5 w-3.5" />,
  "Vie associative": <Compass className="h-3.5 w-3.5" />,
  Brunch: <Coffee className="h-3.5 w-3.5" />,
};

// Composant bouton qui clignote (apparaît/disparaît)
const BlinkingButton = ({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsVisible((prev) => !prev);
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.2 }}
        >
          <Link
            href={href}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-vwa-primary to-vwa-dark px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
          >
            <Sparkles className="h-4 w-4" />
            {children}
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * Affichage de la programmation.
 *
 * Le tri passé / à venir et le balisage Schema.org sont calculés sur le
 * serveur (voir app/evenements/page.tsx) : ce composant ne gère que
 * l'interaction — bascule de vue et filtre par catégorie.
 */
export default function EventsListClient({
  upcomingEvents,
  pastEvents,
  categories,
}: {
  upcomingEvents: PublicEvent[];
  pastEvents: PublicEvent[];
  categories: string[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("tous");
  const [viewMode, setViewMode] = useState<"upcoming" | "past">("upcoming");

  const filteredUpcoming = useMemo(() => {
    if (selectedCategory === "tous") return upcomingEvents;
    return upcomingEvents.filter((e) => e.category === selectedCategory);
  }, [selectedCategory, upcomingEvents]);

  const filteredPast = useMemo(() => {
    if (selectedCategory === "tous") return pastEvents;
    return pastEvents.filter((e) => e.category === selectedCategory);
  }, [selectedCategory, pastEvents]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const stats = [
    {
      label: "Événements à venir",
      value: upcomingEvents.length,
      icon: Sparkles,
    },
    { label: "Souvenirs partagés", value: pastEvents.length, icon: Camera },
    {
      label: "Ancrage",
      value: "Tours",
      icon: MapPin,
      subtitle: "Cœur de la dynamique",
    },
    {
      label: "Culture vivante",
      value: "Transmission",
      icon: Heart,
      subtitle: "Au service de tous",
    },
  ];

  return (
    <>
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* ==================== HEADER ÉDITORIAL PREMIUM ==================== */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12 lg:mb-16"
        >
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="h-px w-8 bg-gradient-to-r from-transparent to-vwa-accent/60" />
            <span className="text-[11px] sm:text-[12px] font-medium tracking-[0.25em] text-vwa-accent/80 uppercase">
              Notre programmation
            </span>
            <div className="h-px w-8 bg-gradient-to-l from-transparent to-vwa-accent/60" />
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-vwa-dark mb-4">
            Programmation prévisionnelle
            <span className="block text-vwa-primary/70 mt-2">
              2027
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-vwa-dark/70 leading-relaxed">
            Découvrez les événements et actions envisagés par Vwa Kiltirèl pour
            l'année 2027. Les dates exactes, lieux et modalités d'inscription
            seront confirmés prochainement.
          </p>

          <p className="mt-3 max-w-xl mx-auto text-xs text-vwa-dark/45 italic">
            Les informations présentées sont susceptibles d'évoluer selon les
            partenariats, les lieux disponibles et le calendrier associatif.
          </p>

          {/* Statistiques */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 max-w-3xl mx-auto">
            {stats.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + idx * 0.05 }}
                className="group rounded-2xl border border-vwa-dark/8 bg-white/80 backdrop-blur-sm p-3 text-center transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                <stat.icon className="h-5 w-5 text-vwa-accent mx-auto mb-2 transition-transform group-hover:scale-110" />
                <p className="text-xl font-bold text-vwa-dark">{stat.value}</p>
                <p className="text-[10px] font-medium text-vwa-dark/50 uppercase tracking-wide">
                  {stat.label}
                </p>
                {stat.subtitle && (
                  <p className="text-[9px] text-vwa-dark/40 mt-0.5">
                    {stat.subtitle}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ==================== NAVIGATION ENTRE VUES ==================== */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <button
            onClick={() => setViewMode("upcoming")}
            className={`relative px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
              viewMode === "upcoming"
                ? "text-white"
                : "text-vwa-dark/60 hover:text-vwa-dark"
            }`}
          >
            {viewMode === "upcoming" && (
              <motion.div
                layoutId="viewMode"
                className="absolute inset-0 rounded-full bg-gradient-to-r from-vwa-dark to-vwa-primary/90 shadow-lg"
                transition={{ type: "spring", duration: 0.45 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <Sparkles className="h-4 w-4" />À venir
            </span>
          </button>
          <button
            onClick={() => setViewMode("past")}
            className={`relative px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
              viewMode === "past"
                ? "text-white"
                : "text-vwa-dark/60 hover:text-vwa-dark"
            }`}
          >
            {viewMode === "past" && (
              <motion.div
                layoutId="viewMode"
                className="absolute inset-0 rounded-full bg-gradient-to-r from-vwa-dark to-vwa-primary/90 shadow-lg"
                transition={{ type: "spring", duration: 0.45 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <Camera className="h-4 w-4" />
              Souvenirs
            </span>
          </button>
        </div>

        {/* ==================== FILTRES PAR CATÉGORIE ==================== */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            const label = cat === "tous" ? "Tous" : cat;
            const Icon =
              cat !== "tous" &&
              categoryIcons[cat as keyof typeof categoryIcons];

            return (
              <motion.button
                key={cat}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-300 ${
                  isActive
                    ? "text-white"
                    : "text-vwa-dark/60 hover:text-vwa-dark"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="eventCategory"
                    className="absolute inset-0 rounded-full bg-vwa-dark"
                    transition={{ type: "spring", duration: 0.4 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {Icon && <span className="opacity-80">{Icon}</span>}
                  {label}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* ==================== ÉVÉNEMENTS À VENIR ==================== */}
        {viewMode === "upcoming" && (
          <motion.section
            key="upcoming"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {filteredUpcoming.length === 0 ? (
              <div className="text-center py-16">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-vwa-dark/5 mb-4">
                  <Sparkles className="h-10 w-10 text-vwa-dark/30" />
                </div>
                <p className="text-vwa-dark/60">
                  Aucun événement à venir dans cette catégorie
                </p>
              </div>
            ) : (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-8"
              >
                {filteredUpcoming.map((event) => {
                  const isFree =
                    event.price?.toLowerCase().includes("gratuit") ||
                    event.price?.toLowerCase().includes("entrée libre");

                  const ctaHref =
                    event.paymentUrl ?? `/evenements/${event.slug}/inscription`;

                  const ctaLabel =
                    event.paymentUrl || isFree ? "Je réserve" : "Je m'inscris";

                  return (
                    <motion.div key={event.slug} variants={itemVariants}>
                      <div className="group overflow-hidden rounded-2xl border border-vwa-dark/8 bg-white/90 shadow-lg transition-all duration-500 hover:shadow-2xl hover:-translate-y-1">
                        <div className="grid gap-0 lg:grid-cols-[1.2fr_0.8fr]">
                          {/* CONTENU */}
                          <div className="relative p-6 md:p-8">
                            <div className="pointer-events-none absolute inset-0">
                              <div className="absolute -right-10 top-0 h-32 w-32 rounded-full bg-vwa-accent/5 blur-3xl" />
                            </div>

                            <div className="relative space-y-4">
                              {/* TAGS */}
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-vwa-accent/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-vwa-accent">
                                  {event.isPreview ? "Prévu" : "À venir"}
                                </span>

                                {event.category && (
                                  <span className="rounded-full bg-vwa-dark/5 px-3 py-1 text-[10px] font-medium text-vwa-dark/70 flex items-center gap-1">
                                    {categoryIcons[event.category] ?? (
                                      <Sparkles className="h-3.5 w-3.5" />
                                    )}
                                    {event.category}
                                  </span>
                                )}

                                {event.tag && (
                                  <span className="rounded-full border border-vwa-accent/20 bg-vwa-accent/5 px-3 py-1 text-[10px] font-medium text-vwa-accent">
                                    {event.tag}
                                  </span>
                                )}
                              </div>

                              {/* TITRE */}
                              <h2 className="text-xl md:text-2xl font-bold text-vwa-dark group-hover:text-vwa-primary transition-colors">
                                {event.title}
                              </h2>

                              {/* DESCRIPTION */}
                              {event.shortDescription && (
                                <p className="text-sm text-vwa-dark/70 leading-relaxed">
                                  {event.shortDescription}
                                </p>
                              )}

                              {/* INFOS */}
                              <div className="space-y-2 pt-2 border-t border-vwa-dark/8">
                                <div className="flex flex-wrap items-center gap-4 text-sm text-vwa-dark/65">
                                  <span className="flex items-center gap-1.5">
                                    <CalendarDays className="h-4 w-4 text-vwa-accent" />
                                    {event.date} • {event.time}
                                  </span>

                                  <span className="flex items-center gap-1.5">
                                    <MapPin className="h-4 w-4 text-vwa-accent" />
                                    {event.location}
                                  </span>
                                </div>

                                {event.price && (
                                  <div className="flex items-center gap-1.5 text-sm">
                                    <Ticket className="h-4 w-4 text-vwa-accent" />
                                    <span className="font-semibold text-vwa-dark">
                                      {event.price}
                                    </span>
                                  </div>
                                )}
                              </div>

                              {/* ACTIONS */}
                              <div className="flex flex-wrap items-center gap-3 pt-2">
                                <Link
                                  href={`/evenements/${event.slug}`}
                                  className="inline-flex items-center gap-2 rounded-full border border-vwa-dark/15 bg-white px-5 py-2.5 text-sm font-medium text-vwa-dark/80 shadow-sm transition-all duration-300 hover:border-vwa-primary/40 hover:bg-vwa-primary/5 hover:text-vwa-primary"
                                >
                                  Voir la fiche
                                  <ArrowRight className="h-4 w-4" />
                                </Link>

                                {!event.isPreview && (
                                  <BlinkingButton href={ctaHref}>
                                    {ctaLabel}
                                  </BlinkingButton>
                                )}
                              </div>

                              {event.isPreview && (
                                <p className="text-[10px] text-vwa-dark/40 italic pt-1">
                                  Programmation prévisionnelle — dates et modalités à confirmer.
                                </p>
                              )}
                            </div>
                          </div>

                          {/* IMAGE */}
                          <div className="relative min-h-[300px] lg:min-h-full overflow-hidden bg-vwa-dark/8 flex items-center justify-center">
                            <Image
                              src={event.image}
                              alt={event.title}
                              fill
                              className="object-contain transition-transform duration-700 group-hover:scale-105"
                              sizes="(min-width: 1024px) 40vw, 100vw"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </motion.section>
        )}

        {/* ==================== ÉVÉNEMENTS PASSÉS ==================== */}
        {viewMode === "past" && (
          <motion.section
            key="past"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {filteredPast.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-vwa-dark/5 mb-2">
                  <Camera className="h-10 w-10 text-vwa-dark/30" />
                </div>
                <p className="text-base font-semibold text-vwa-dark/70">
                  Aucun événement archivé pour le moment
                </p>
                <p className="max-w-md mx-auto text-sm text-vwa-dark/50 leading-relaxed">
                  Nos archives seront enrichies après les premiers événements de
                  la programmation 2027. Vous y retrouverez les photos, vidéos
                  et souvenirs des actions menées par Vwa Kiltirèl.
                </p>
              </div>
            ) : (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                {filteredPast.map((event) => (
                  <motion.div key={event.slug} variants={itemVariants}>
                    <div className="group relative overflow-hidden rounded-2xl bg-white/90 border border-vwa-dark/8 shadow-md transition-all duration-500 hover:shadow-xl hover:-translate-y-1">
                      <Link
                        href={`/evenements/${event.slug}`}
                        className="block"
                      >
                        {/* Image */}
                        <div className="relative h-52 overflow-hidden">
                          <Image
                            src={event.image}
                            alt={event.title}
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                            sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                          {/* Badges overlay */}
                          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-black/50 backdrop-blur-sm px-3 py-1 text-[10px] font-medium text-white/90">
                              Souvenir
                            </span>

                            {event.category && (
                              <span className="rounded-full bg-white/20 backdrop-blur-sm px-3 py-1 text-[10px] font-medium text-white flex items-center gap-1">
                                {categoryIcons[event.category] ?? (
                                  <Sparkles className="h-3.5 w-3.5" />
                                )}
                                {event.category}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Contenu */}
                        <div className="p-5 space-y-3">
                          <div className="flex items-center gap-2 text-xs text-vwa-dark/50">
                            <CalendarDays className="h-3.5 w-3.5" />
                            <span>{event.date}</span>
                          </div>

                          <h3 className="font-semibold text-vwa-dark line-clamp-2 text-base">
                            {event.title}
                          </h3>

                          <p className="text-xs text-vwa-dark/60 flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {event.location}
                          </p>

                          {event.shortDescription && (
                            <p className="text-xs text-vwa-dark/65 line-clamp-2">
                              {event.shortDescription}
                            </p>
                          )}

                          <div className="pt-2 flex items-center gap-3 text-xs">
                            <span className="text-vwa-primary font-medium hover:text-vwa-dark transition-colors">
                              Voir la fiche
                            </span>
                            <span className="text-vwa-dark/20">•</span>
                            <span className="text-vwa-dark/50 flex items-center gap-1">
                              <Camera className="h-3 w-3" />
                              Souvenirs disponibles
                            </span>
                          </div>
                        </div>
                      </Link>

                      {/* Bouton médiathèque séparé, hors du Link principal */}
                      <div className="px-5 pb-5">
                        <Link
                          href={`/mediatheque?event=${event.slug}`}
                          className="inline-flex items-center gap-1 text-xs text-vwa-dark/50 hover:text-vwa-primary transition-colors"
                        >
                          <Camera className="h-3 w-3" />
                          Ouvrir la médiathèque
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </motion.section>
        )}

        {/* ==================== CITATION INSPIRANTE ==================== */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-16 pt-8 border-t border-vwa-dark/8"
        >
          <blockquote className="max-w-2xl mx-auto">
            <p className="text-sm italic text-vwa-dark/50">
              &ldquo;Chaque événement est une invitation à célébrer nos racines,
              à partager nos émotions et à construire ensemble l&apos;avenir de
              notre communauté.&rdquo;
            </p>
            <cite className="block mt-3 text-xs font-medium text-vwa-primary/70 tracking-wide">
              — Vwa Kiltirèl, culture vivante
            </cite>
          </blockquote>
        </motion.div>
      </main>
    </>
  );
}
