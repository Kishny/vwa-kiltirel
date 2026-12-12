// app/(admin)/admin/evenements/page.tsx
// =========================================================
// Gestion de la programmation.
//
// La page ne fait que charger et sérialiser : toute décision
// d'autorisation est prise côté serveur, ici et à nouveau dans
// les routes API. L'interface ne fait que refléter le résultat.
// =========================================================

import { connectToDatabase } from "@/lib/mongodb";
import SiteEvent from "@/models/SiteEvent";
import { getAdminSession } from "@/lib/admin-guard";
import { sessionHasPermission } from "@/lib/permissions";
import EventsManager, {
  type AdminEvent,
} from "@/components/admin/evenements/EventsManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Programmation | Administration",
};

type EventRow = {
  _id: unknown;
  slug?: string;
  title?: string;
  category?: string;
  tag?: string;
  startDate?: Date | null;
  endDate?: Date | null;
  dateLabel?: string;
  timeLabel?: string;
  location?: string;
  price?: string;
  shortDescription?: string;
  aboutHeadline?: string;
  description?: string;
  image?: string;
  paymentUrl?: string;
  maxPlaces?: number | null;
  highlights?: string[];
  audiencePoints?: string[];
  isPreview?: boolean;
  program?: { time: string; label: string }[];
  speakers?: { name: string; role?: string }[];
  isDateConfirmed?: boolean;
  isPublished?: boolean;
  displayOrder?: number;
};

function serialize(row: EventRow): AdminEvent {
  return {
    _id: String(row._id),
    slug: row.slug ?? "",
    title: row.title ?? "",
    category: row.category ?? "",
    tag: row.tag ?? "",
    startDate: row.startDate ? new Date(row.startDate).toISOString() : null,
    endDate: row.endDate ? new Date(row.endDate).toISOString() : null,
    dateLabel: row.dateLabel ?? "",
    timeLabel: row.timeLabel ?? "",
    location: row.location ?? "",
    price: row.price ?? "",
    shortDescription: row.shortDescription ?? "",
    aboutHeadline: row.aboutHeadline ?? "",
    description: row.description ?? "",
    image: row.image ?? "",
    paymentUrl: row.paymentUrl ?? "",
    maxPlaces: row.maxPlaces ?? null,
    highlights: row.highlights ?? [],
    audiencePoints: row.audiencePoints ?? [],
    isPreview: row.isPreview === true,
    program: row.program ?? [],
    speakers: row.speakers ?? [],
    isDateConfirmed: row.isDateConfirmed === true,
    isPublished: row.isPublished === true,
    displayOrder: row.displayOrder ?? 0,
  };
}

async function loadEvents(): Promise<{ events: AdminEvent[]; failed: boolean }> {
  try {
    await connectToDatabase();

    const rows = (await SiteEvent.find()
      .sort({ startDate: 1, displayOrder: 1, title: 1 })
      .lean()) as unknown as EventRow[];

    return { events: rows.map(serialize), failed: false };
  } catch (error) {
    console.error("/admin/evenements : chargement impossible", error);
    return { events: [], failed: true };
  }
}

export default async function AdminEvenementsPage() {
  const session = await getAdminSession();

  if (!sessionHasPermission(session, "events:read")) {
    return (
      <div className="rounded-[1.5rem] border border-vwa-terracotta/25 bg-vwa-terracotta/5 p-6 text-sm text-vwa-terracotta">
        Votre rôle ne donne pas accès à la programmation.
      </div>
    );
  }

  const canWrite = sessionHasPermission(session, "events:write");
  const canPublish = sessionHasPermission(session, "events:publish");

  const { events, failed } = await loadEvents();

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] border border-vwa-background/80 bg-white/95 p-6 shadow-[0_22px_60px_rgba(28,22,18,0.10)] sm:p-8">
        <p className="inline-flex items-center gap-2 rounded-full bg-vwa-dark/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-vwa-dark/60">
          Programmation
        </p>
        <h1 className="mt-4 text-3xl font-extrabold text-vwa-dark sm:text-4xl">
          Événements du site
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-vwa-dark/70 sm:text-base">
          Chaque fiche publiée correspond à une page indexée par Google. La date
          de début alimente le balisage des résultats enrichis : elle est
          obligatoire pour publier, et le slug ne se change pas sans
          confirmation.
        </p>

        {!canPublish && (
          <p className="mt-4 rounded-xl bg-vwa-background/70 px-4 py-3 text-xs text-vwa-dark/60">
            {canWrite
              ? "Vous pouvez créer et modifier les fiches. La mise en ligne relève de la présidence."
              : "Votre rôle donne un accès en lecture seule à la programmation."}
          </p>
        )}
      </section>

      {failed ? (
        <div className="rounded-[1.5rem] border border-vwa-terracotta/25 bg-vwa-terracotta/5 p-5 text-sm text-vwa-terracotta">
          La base de données est momentanément injoignable, la programmation ne
          peut pas être chargée. Le site public continue de fonctionner.
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-[1.5rem] bg-vwa-background/60 px-5 py-4 text-sm text-vwa-dark/65">
          Aucun événement en base. Lancez la migration
          (<code className="text-xs">node scripts/migrate-events.mjs --apply</code>)
          pour y importer la programmation existante, ou créez une première
          fiche.
          {canWrite && (
            <div className="mt-4">
              <EventsManager
                initialEvents={[]}
                canWrite={canWrite}
                canPublish={canPublish}
              />
            </div>
          )}
        </div>
      ) : (
        <section className="rounded-[2rem] border border-vwa-background/80 bg-white/95 p-5 shadow-[0_18px_45px_rgba(28,22,18,0.10)] sm:p-6">
          <EventsManager
            initialEvents={events}
            canWrite={canWrite}
            canPublish={canPublish}
          />
        </section>
      )}
    </div>
  );
}
