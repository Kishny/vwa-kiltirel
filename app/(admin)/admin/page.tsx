// app/(admin)/admin/page.tsx
// =========================================================
// Vue d'ensemble de l'administration.
//
// Toutes les valeurs affichées proviennent de la base. Les
// trois tuiles de la maquette sans source — membres, dons,
// tâches — ont été remplacées par des métriques réelles :
// participants inscrits, abonnés à la newsletter et demandes
// de partenariat à qualifier. Les tâches listées sont déduites
// de l'état des données, jamais saisies en dur.
// =========================================================

import Image from "next/image";
import Link from "next/link";
import { getAdminSession } from "@/lib/admin-guard";
import { sessionHasPermission } from "@/lib/permissions";
import { getDashboardData } from "@/lib/admin-dashboard";
import ActivityChart from "@/components/admin/dashboard/ActivityChart";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Vue d’ensemble | Administration",
};

const ICONS = "/dashboard/Vwa_Kiltirel_12_icones";
const CARDS = "/dashboard/Vwa_Kiltirel_4_fonds_cartes";

const LEVEL_STYLES: Record<string, string> = {
  urgent: "bg-vwa-terracotta/12 text-vwa-terracotta",
  important: "bg-vwa-accent/15 text-[#A96F22]",
  normal: "bg-vwa-green/12 text-vwa-green",
};

const LEVEL_LABELS: Record<string, string> = {
  urgent: "Urgent",
  important: "Important",
  normal: "Normal",
};

const TONE_DOTS: Record<string, string> = {
  primary: "bg-vwa-primary",
  terracotta: "bg-vwa-terracotta",
  accent: "bg-vwa-accent",
  green: "bg-vwa-green",
};

function StatTile({
  icon,
  label,
  value,
  delta,
  tone,
}: {
  icon: string;
  label: string;
  value: number;
  delta: string | null;
  tone: "terracotta" | "accent" | "green" | "primary";
}) {
  const ring = {
    terracotta: "bg-vwa-terracotta/10",
    accent: "bg-vwa-accent/12",
    green: "bg-vwa-green/10",
    primary: "bg-vwa-primary/10",
  }[tone];

  return (
    <div className="rounded-[1.5rem] border border-vwa-dark/8 bg-white p-5 shadow-[0_12px_34px_rgba(59,38,29,0.07)]">
      <div className={`mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl ${ring}`}>
        <Image src={icon} alt="" width={40} height={40} className="h-8 w-8" />
      </div>

      <p className="text-sm font-medium text-vwa-dark/60">{label}</p>
      <p className="mt-1 text-[2.1rem] font-extrabold leading-none text-vwa-dark">
        {value}
      </p>

      {delta && (
        <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-vwa-green">
          <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden>
            <path
              d="M6 2.5 L6 9.5 M6 2.5 L3 5.5 M6 2.5 L9 5.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
          {delta}
        </p>
      )}
    </div>
  );
}

function QuickCard({
  href,
  background,
  label,
}: {
  href: string;
  background: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="group relative flex h-[132px] items-end overflow-hidden rounded-[1.4rem] shadow-[0_12px_30px_rgba(59,38,29,0.14)] transition-transform duration-200 hover:-translate-y-1"
    >
      <Image
        src={background}
        alt=""
        fill
        sizes="(max-width: 640px) 50vw, 25vw"
        className="object-cover"
      />
      <div className="relative z-10 flex w-full items-end justify-between gap-3 p-4">
        <span className="max-w-[9rem] text-[1.05rem] font-extrabold leading-tight text-white drop-shadow-sm">
          {label}
        </span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur-sm transition group-hover:bg-white/40">
          <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
            <path
              d="M3 8h10M9 4l4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        </span>
      </div>
    </Link>
  );
}

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  const data = await getDashboardData(session?.email);

  const canSeePartners = sessionHasPermission(session, "requests:read");
  const greetingName = data.firstName;

  return (
    <div className="space-y-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-vwa-dark/40">
        Dashboard principal
      </p>

      {/* ---------- Bandeau d'accueil ---------- */}
      <section className="relative min-h-[172px] overflow-hidden rounded-[1.75rem] bg-white shadow-[0_14px_40px_rgba(59,38,29,0.07)] sm:min-h-[196px]">
        {/* Le cadrage est ancré en haut : centré, l'illustration perdait
            le haut du foulard, le sujet étant placé haut dans l'image. */}
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] sm:block">
          <Image
            src="/dashboard/hero-accueil.png"
            alt=""
            fill
            sizes="(max-width: 1280px) 40vw, 520px"
            className="object-cover object-top"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/70 to-transparent" />
        </div>

        <div className="relative z-10 px-6 py-7 sm:px-8 sm:py-9">
          <h1 className="text-[2.4rem] font-extrabold leading-none text-vwa-dark sm:text-[2.9rem]">
            Bonjour{greetingName ? `, ${greetingName}` : ""}
          </h1>
          <p className="mt-2.5 max-w-md text-sm text-vwa-dark/60 sm:text-base">
            Voici un aperçu de votre association aujourd&apos;hui.
          </p>
        </div>
      </section>

      {!data.available && (
        <p className="rounded-[1.25rem] border border-vwa-terracotta/25 bg-vwa-terracotta/5 px-5 py-4 text-sm text-vwa-terracotta">
          La base de données est momentanément injoignable : les indicateurs ne
          peuvent pas être calculés. Le site public reste en ligne.
        </p>
      )}

      {/* ---------- Indicateurs ---------- */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          icon={`${ICONS}/10-calendrier.png`}
          label="Événements à venir"
          value={data.upcomingEvents}
          delta={
            data.upcomingNext30 > 0 ? `${data.upcomingNext30} sous 30 jours` : null
          }
          tone="terracotta"
        />
        <StatTile
          icon={`${ICONS}/03-inscriptions.png`}
          label="Participants inscrits"
          value={data.participants}
          delta={
            data.participantsThisMonth > 0
              ? `+${data.participantsThisMonth} ce mois`
              : null
          }
          tone="accent"
        />
        <StatTile
          icon={`${ICONS}/04-newsletter.png`}
          label="Abonnés newsletter"
          value={data.newsletterActive}
          delta={
            data.newsletterThisMonth > 0
              ? `+${data.newsletterThisMonth} ce mois`
              : null
          }
          tone="green"
        />
        <StatTile
          icon={`${ICONS}/05-partenaires-mecenes.png`}
          label="Demandes à qualifier"
          value={data.pendingRequests}
          delta={
            data.newRequestsThisMonth > 0
              ? `+${data.newRequestsThisMonth} ce mois`
              : null
          }
          tone="primary"
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        {/* ---------- Colonne principale ---------- */}
        <div className="space-y-5">
          <ActivityChart monthly={data.monthly} breakdown={data.breakdown} />

          {/* Actions rapides */}
          <section className="rounded-[1.75rem] border border-vwa-dark/8 bg-white p-5 shadow-[0_14px_40px_rgba(59,38,29,0.07)] sm:p-6">
            <div className="mb-4 flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-vwa-accent/12 text-vwa-accent">
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                  <path
                    d="M13 2 L4 14h7l-1 8 9-12h-7z"
                    fill="currentColor"
                  />
                </svg>
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-vwa-dark">
                  Actions rapides
                </h2>
                <p className="mt-0.5 text-sm text-vwa-dark/55">
                  Accédez directement aux fonctions les plus utilisées.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <QuickCard
                href="/admin/evenements"
                background={`${CARDS}/01-chocolat.png`}
                label="Voir la programmation"
              />
              <QuickCard
                href="/admin/inscriptions"
                background={`${CARDS}/02-terracotta.png`}
                label="Gérer les inscriptions"
              />
              <QuickCard
                href="/admin/evenements"
                background={`${CARDS}/03-ocre-dore.png`}
                label="Créer un événement"
              />
              <QuickCard
                href={canSeePartners ? "/admin/partenariats" : "/admin/newsletter"}
                background={`${CARDS}/04-vert-olive.png`}
                label={canSeePartners ? "Partenaires & mécènes" : "Gérer la newsletter"}
              />
            </div>
          </section>
        </div>

        {/* ---------- Colonne latérale ---------- */}
        <div className="space-y-5">
          {/* Événements à venir */}
          <section className="rounded-[1.75rem] border border-vwa-dark/8 bg-white p-5 shadow-[0_14px_40px_rgba(59,38,29,0.07)]">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2.5 text-base font-extrabold text-vwa-dark">
                <Image
                  src={`${ICONS}/10-calendrier.png`}
                  alt=""
                  width={32}
                  height={32}
                  className="h-7 w-7"
                />
                Événements à venir
              </h2>
              <Link
                href="/admin/evenements"
                className="shrink-0 text-xs font-semibold text-vwa-terracotta hover:underline"
              >
                Voir tout →
              </Link>
            </div>

            {data.nextEvents.length === 0 ? (
              <p className="rounded-xl bg-vwa-background/60 px-4 py-3 text-sm text-vwa-dark/55">
                Aucun événement publié avec une date à venir.
              </p>
            ) : (
              <ul className="divide-y divide-vwa-dark/6">
                {data.nextEvents.map((event) => (
                  <li key={event.slug} className="flex items-center gap-3.5 py-3">
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-vwa-background">
                      <span className="text-base font-extrabold leading-none text-vwa-dark">
                        {event.day}
                      </span>
                      <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-vwa-dark/50">
                        {event.month}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        href="/admin/evenements"
                        className="block truncate text-sm font-semibold text-vwa-dark hover:text-vwa-terracotta"
                      >
                        {event.title}
                      </Link>
                      <p className="mt-0.5 truncate text-[11px] text-vwa-dark/50">
                        {event.location}
                      </p>
                    </div>

                    <span className="shrink-0 whitespace-nowrap text-[11px] font-medium text-vwa-dark/45">
                      {event.inscrits} inscrit{event.inscrits > 1 ? "s" : ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* À traiter */}
          <section className="rounded-[1.75rem] border border-vwa-dark/8 bg-white p-5 shadow-[0_14px_40px_rgba(59,38,29,0.07)]">
            <h2 className="mb-4 flex items-center gap-2.5 text-base font-extrabold text-vwa-dark">
              <Image
                src={`${ICONS}/07-contenus.png`}
                alt=""
                width={32}
                height={32}
                className="h-7 w-7"
              />
              À traiter
            </h2>

            {data.todo.length === 0 ? (
              <p className="rounded-xl bg-vwa-green/8 px-4 py-3 text-sm text-vwa-green">
                Rien en attente. Tout est à jour.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {data.todo.map((item) => (
                  <li key={item.label} className="flex items-center gap-3">
                    <Link
                      href={item.href}
                      className="min-w-0 flex-1 truncate text-sm text-vwa-dark/80 hover:text-vwa-terracotta"
                    >
                      {item.label}
                    </Link>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${LEVEL_STYLES[item.level]}`}
                    >
                      {LEVEL_LABELS[item.level]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Activité récente */}
          <section className="rounded-[1.75rem] border border-vwa-dark/8 bg-white p-5 shadow-[0_14px_40px_rgba(59,38,29,0.07)]">
            <h2 className="mb-4 flex items-center gap-2.5 text-base font-extrabold text-vwa-dark">
              <Image
                src={`${ICONS}/02-communication.png`}
                alt=""
                width={32}
                height={32}
                className="h-7 w-7"
              />
              Activité récente
            </h2>

            {data.activity.length === 0 ? (
              <p className="rounded-xl bg-vwa-background/60 px-4 py-3 text-sm text-vwa-dark/55">
                Aucune activité enregistrée pour l&apos;instant.
              </p>
            ) : (
              <ul className="space-y-3.5">
                {data.activity.map((item, index) => (
                  <li key={`${item.at}-${index}`} className="flex items-start gap-3">
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${TONE_DOTS[item.tone]}`}
                    />
                    <span className="min-w-0 flex-1 text-sm leading-snug text-vwa-dark/75">
                      {item.label}
                    </span>
                    <span className="shrink-0 whitespace-nowrap text-[11px] text-vwa-dark/40">
                      {item.at}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
