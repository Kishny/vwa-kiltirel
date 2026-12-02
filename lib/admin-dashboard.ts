// lib/admin-dashboard.ts
// =========================================================
// Agrégats du tableau de bord d'administration.
//
// Règle tenue d'un bout à l'autre : aucun chiffre affiché
// n'est inventé. Chaque valeur provient d'une collection
// réelle, et une section sans donnée affiche un état vide
// plutôt qu'un nombre de démonstration.
// =========================================================

import { connectToDatabase } from "@/lib/mongodb";
import SiteEvent from "@/models/SiteEvent";
import EventInscription from "@/models/EventInscription";
import NewsletterSubscriber from "@/models/NewsletterSubscriber";
import PartnershipRequest from "@/models/PartnershipRequest";
import PartnershipActivity from "@/models/PartnershipActivity";
import AdminUser from "@/models/AdminUser";

export type MonthPoint = {
  label: string;
  inscriptions: number;
  participants: number;
};

export type Slice = {
  label: string;
  value: number;
  color: string;
};

export type UpcomingEvent = {
  slug: string;
  title: string;
  day: string;
  month: string;
  location: string;
  inscrits: number;
};

export type TodoItem = {
  label: string;
  href: string;
  level: "urgent" | "important" | "normal";
};

export type ActivityItem = {
  label: string;
  at: string;
  tone: "primary" | "terracotta" | "accent" | "green";
};

export type DashboardData = {
  available: boolean;
  firstName: string | null;
  upcomingEvents: number;
  upcomingNext30: number;
  participants: number;
  participantsThisMonth: number;
  newsletterActive: number;
  newsletterThisMonth: number;
  pendingRequests: number;
  newRequestsThisMonth: number;
  monthly: MonthPoint[];
  breakdown: Slice[];
  nextEvents: UpcomingEvent[];
  todo: TodoItem[];
  activity: ActivityItem[];
};

const EMPTY: DashboardData = {
  available: false,
  firstName: null,
  upcomingEvents: 0,
  upcomingNext30: 0,
  participants: 0,
  participantsThisMonth: 0,
  newsletterActive: 0,
  newsletterThisMonth: 0,
  pendingRequests: 0,
  newRequestsThisMonth: 0,
  monthly: [],
  breakdown: [],
  nextEvents: [],
  todo: [],
  activity: [],
};

const MONTHS_SHORT = [
  "Janv.", "Févr.", "Mars", "Avril", "Mai", "Juin",
  "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc.",
];

const MONTHS_LONG = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

/** Palette de la charte, réutilisée pour les parts du graphique. */
const SLICE_COLORS = ["#C44B34", "#C78C3B", "#4B7A3D", "#1D5B6B", "#3B261D"];

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** Les six derniers mois, du plus ancien au plus récent. */
function lastSixMonths(now: Date): { start: Date; end: Date; label: string }[] {
  const out: { start: Date; end: Date; label: string }[] = [];

  for (let offset = 5; offset >= 0; offset -= 1) {
    const start = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - offset + 1, 1);
    out.push({ start, end, label: MONTHS_SHORT[start.getMonth()] });
  }

  return out;
}

function relativeFrench(from: Date, now: Date): string {
  const minutes = Math.floor((now.getTime() - from.getTime()) / 60000);

  if (minutes < 1) return "à l’instant";
  if (minutes < 60) return `Il y a ${minutes} min`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Il y a ${hours} h`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "Hier";
  if (days < 7) return `Il y a ${days} jours`;

  return `${from.getDate()} ${MONTHS_LONG[from.getMonth()]}`;
}

type InscriptionRow = {
  eventSlug?: string;
  eventTitle?: string;
  firstName?: string;
  lastName?: string;
  adults?: number;
  children?: number;
  status?: string;
  createdAt?: Date;
};

type EventRow = {
  slug?: string;
  title?: string;
  category?: string;
  startDate?: Date | null;
  dateLabel?: string;
  location?: string;
  isPublished?: boolean;
};

export async function getDashboardData(
  email: string | null | undefined
): Promise<DashboardData> {
  try {
    await connectToDatabase();

    const now = new Date();
    const monthStart = startOfMonth(now);
    const inThirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const [
      admin,
      events,
      inscriptions,
      newsletterActive,
      newsletterThisMonth,
      pendingRequests,
      newRequestsThisMonth,
      activities,
      recentRequests,
    ] = await Promise.all([
      email
        ? AdminUser.findOne({ email: email.toLowerCase() })
            .select("firstName")
            .lean<{ firstName?: string } | null>()
        : Promise.resolve(null),

      SiteEvent.find()
        .select("slug title category startDate dateLabel location isPublished")
        .sort({ startDate: 1 })
        .lean<EventRow[]>(),

      // Toutes les inscriptions des six derniers mois, plus celles
      // rattachées aux événements à venir : une seule lecture sert
      // la courbe, la répartition et les compteurs par événement.
      EventInscription.find()
        .select("eventSlug eventTitle firstName lastName adults children status createdAt")
        .sort({ createdAt: -1 })
        .lean<InscriptionRow[]>(),

      NewsletterSubscriber.countDocuments({ isActive: true }),
      NewsletterSubscriber.countDocuments({
        isActive: true,
        subscribedAt: { $gte: monthStart },
      }),
      PartnershipRequest.countDocuments({
        status: { $in: ["nouvelle", "a_qualifier"] },
      }),
      PartnershipRequest.countDocuments({ createdAt: { $gte: monthStart } }),

      PartnershipActivity.find()
        .sort({ createdAt: -1 })
        .limit(4)
        .lean<{ summary?: string; createdAt?: Date }[]>(),

      PartnershipRequest.find()
        .select("organisationName createdAt")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean<{ organisationName?: string; createdAt?: Date }[]>(),
    ]);

    // ---- Événements ----
    const published = events.filter((e) => e.isPublished);
    const upcoming = published.filter(
      (e) => e.startDate && new Date(e.startDate).getTime() >= now.getTime()
    );
    const upcomingNext30 = upcoming.filter(
      (e) => new Date(e.startDate as Date).getTime() <= inThirtyDays.getTime()
    ).length;

    const categoryBySlug = new Map<string, string>();
    events.forEach((e) => {
      if (e.slug) categoryBySlug.set(e.slug, e.category || "Autres");
    });

    // ---- Inscriptions ----
    const retained = inscriptions.filter((i) => i.status !== "cancelled");

    const participantsOf = (row: InscriptionRow) =>
      Math.max(1, (row.adults ?? 1) + (row.children ?? 0));

    const participants = retained.reduce((sum, i) => sum + participantsOf(i), 0);

    const participantsThisMonth = retained
      .filter((i) => i.createdAt && new Date(i.createdAt) >= monthStart)
      .reduce((sum, i) => sum + participantsOf(i), 0);

    // ---- Courbe sur six mois ----
    const monthly: MonthPoint[] = lastSixMonths(now).map(({ start, end, label }) => {
      const slice = retained.filter((i) => {
        if (!i.createdAt) return false;
        const at = new Date(i.createdAt);
        return at >= start && at < end;
      });

      return {
        label,
        inscriptions: slice.length,
        participants: slice.reduce((sum, i) => sum + participantsOf(i), 0),
      };
    });

    // ---- Répartition par catégorie d'événement ----
    const byCategory = new Map<string, number>();
    retained.forEach((i) => {
      if (!i.eventSlug) return;
      const category = categoryBySlug.get(i.eventSlug) ?? "Autres";
      byCategory.set(category, (byCategory.get(category) ?? 0) + participantsOf(i));
    });

    const breakdown: Slice[] = Array.from(byCategory.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, value], index) => ({
        label,
        value,
        color: SLICE_COLORS[index % SLICE_COLORS.length],
      }));

    // ---- Prochains événements, avec leur nombre d'inscrits ----
    const inscritsBySlug = new Map<string, number>();
    retained.forEach((i) => {
      if (!i.eventSlug) return;
      inscritsBySlug.set(
        i.eventSlug,
        (inscritsBySlug.get(i.eventSlug) ?? 0) + participantsOf(i)
      );
    });

    const nextEvents: UpcomingEvent[] = upcoming.slice(0, 3).map((e) => {
      const start = new Date(e.startDate as Date);
      return {
        slug: e.slug ?? "",
        title: e.title ?? "",
        day: String(start.getUTCDate()).padStart(2, "0"),
        month: MONTHS_SHORT[start.getUTCMonth()].replace(".", "").toUpperCase(),
        location: e.location ?? "",
        inscrits: inscritsBySlug.get(e.slug ?? "") ?? 0,
      };
    });

    // ---- À traiter : des tâches déduites des données, jamais inventées ----
    const todo: TodoItem[] = [];

    const pendingInscriptions = retained.filter((i) => i.status === "pending").length;
    if (pendingInscriptions > 0) {
      todo.push({
        label: `Valider ${pendingInscriptions} inscription${pendingInscriptions > 1 ? "s" : ""} en attente`,
        href: "/admin/inscriptions",
        level: "urgent",
      });
    }

    if (pendingRequests > 0) {
      todo.push({
        label: `Qualifier ${pendingRequests} demande${pendingRequests > 1 ? "s" : ""} de partenariat`,
        href: "/admin/partenariats/demandes",
        level: "important",
      });
    }

    const sansDate = events.filter((e) => !e.startDate).length;
    if (sansDate > 0) {
      todo.push({
        label: `Renseigner la date de ${sansDate} événement${sansDate > 1 ? "s" : ""}`,
        href: "/admin/evenements",
        level: "important",
      });
    }

    const horsLigne = events.filter((e) => !e.isPublished).length;
    if (horsLigne > 0) {
      todo.push({
        label: `${horsLigne} événement${horsLigne > 1 ? "s" : ""} hors ligne à publier`,
        href: "/admin/evenements",
        level: "normal",
      });
    }

    // ---- Activité récente, fusionnée puis triée ----
    const feed: { label: string; at: Date; tone: ActivityItem["tone"] }[] = [];

    retained.slice(0, 4).forEach((i) => {
      if (!i.createdAt) return;
      const who = [i.firstName, i.lastName].filter(Boolean).join(" ").trim();
      feed.push({
        label: `Nouvelle inscription : ${i.eventTitle ?? "événement"}${who ? ` — ${who}` : ""}`,
        at: new Date(i.createdAt),
        tone: "green",
      });
    });

    recentRequests.forEach((r) => {
      if (!r.createdAt) return;
      feed.push({
        label: `Demande de partenariat reçue${r.organisationName ? ` : ${r.organisationName}` : ""}`,
        at: new Date(r.createdAt),
        tone: "terracotta",
      });
    });

    activities.forEach((a) => {
      if (!a.createdAt || !a.summary) return;
      feed.push({ label: a.summary, at: new Date(a.createdAt), tone: "accent" });
    });

    const activity: ActivityItem[] = feed
      .sort((a, b) => b.at.getTime() - a.at.getTime())
      .slice(0, 5)
      .map((item) => ({
        label: item.label,
        at: relativeFrench(item.at, now),
        tone: item.tone,
      }));

    return {
      available: true,
      firstName: admin?.firstName?.trim() || null,
      upcomingEvents: upcoming.length,
      upcomingNext30,
      participants,
      participantsThisMonth,
      newsletterActive,
      newsletterThisMonth,
      pendingRequests,
      newRequestsThisMonth,
      monthly,
      breakdown,
      nextEvents,
      todo,
      activity,
    };
  } catch (error) {
    console.error("admin-dashboard : agrégats indisponibles", error);
    return EMPTY;
  }
}
