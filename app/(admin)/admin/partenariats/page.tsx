import Link from "next/link";
import {
  ArrowRightIcon,
  BuildingOffice2Icon,
  InboxArrowDownIcon,
  BanknotesIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

import { connectToDatabase } from "@/lib/mongodb";
import Partner from "@/models/Partner";
import PartnershipRequest from "@/models/PartnershipRequest";
import PartnershipContribution from "@/models/PartnershipContribution";
import PartnershipActivity from "@/models/PartnershipActivity";
import { getAdminSession } from "@/lib/admin-guard";
import { sessionHasPermission, ROLE_LABELS, type Role } from "@/lib/permissions";
import { REQUEST_STATUS_LABELS, type RequestStatus } from "@/lib/partnerships/constants";

export const dynamic = "force-dynamic";

type Stats = {
  activePartners: number;
  activeMecenes: number;
  totalRequests: number;
  pendingRequests: number;
  negotiating: number;
  renewalsDue: number;
  confirmedAmount: number | null;
  inKindCount: number;
  skillsCount: number;
};

async function loadStats(canReadFinancial: boolean): Promise<Stats | null> {
  try {
    await connectToDatabase();

    const now = new Date();
    const inSixtyDays = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);

    const [
      activePartners,
      activeMecenes,
      totalRequests,
      pendingRequests,
      negotiating,
      renewalsDue,
      inKindCount,
      skillsCount,
      amounts,
    ] = await Promise.all([
      Partner.countDocuments({ status: "actif" }),
      Partner.countDocuments({ status: "actif", category: "mecene" }),
      PartnershipRequest.countDocuments(),
      PartnershipRequest.countDocuments({
        status: { $in: ["nouvelle", "a_qualifier"] },
      }),
      PartnershipRequest.countDocuments({
        status: { $in: ["negociation", "proposition_envoyee", "attente_signature"] },
      }),
      Partner.countDocuments({
        status: "actif",
        endsAt: { $ne: null, $lte: inSixtyDays },
      }),
      PartnershipContribution.countDocuments({ kind: "materielle" }),
      PartnershipContribution.countDocuments({ kind: "humaine" }),
      canReadFinancial
        ? PartnershipContribution.aggregate([
            { $match: { kind: "financiere", stage: { $in: ["confirmee", "recue"] } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ])
        : Promise.resolve([]),
    ]);

    return {
      activePartners,
      activeMecenes,
      totalRequests,
      pendingRequests,
      negotiating,
      renewalsDue,
      inKindCount,
      skillsCount,
      confirmedAmount: canReadFinancial ? (amounts[0]?.total ?? 0) : null,
    };
  } catch (error) {
    console.error("/admin/partenariats : statistiques indisponibles", error);
    return null;
  }
}

type ActivityRow = {
  _id: unknown;
  summary: string;
  actorEmail: string | null;
  createdAt: Date;
};

async function loadActivities(): Promise<ActivityRow[]> {
  try {
    await connectToDatabase();
    return (await PartnershipActivity.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .lean()) as unknown as ActivityRow[];
  } catch {
    return [];
  }
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-[1.5rem] border border-vwa-background/80 bg-white/95 p-5 shadow-[0_14px_36px_rgba(28,22,18,0.08)]">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-vwa-primary/10 text-vwa-primary">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-2xl font-extrabold text-vwa-dark">{value}</p>
      <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-vwa-dark/50">
        {label}
      </p>
      {hint && <p className="mt-1 text-[11px] text-vwa-dark/40">{hint}</p>}
    </div>
  );
}

export default async function AdminPartenariatsPage() {
  const session = await getAdminSession();
  const canReadFinancial = sessionHasPermission(
    session,
    "contributions:read_financial"
  );

  const [stats, activities] = await Promise.all([
    loadStats(canReadFinancial),
    loadActivities(),
  ]);

  const roleLabel = session?.role
    ? ROLE_LABELS[session.role as Role]
    : "Session inconnue";

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-[2rem] border border-vwa-background/80 bg-white/95 p-6 shadow-[0_22px_60px_rgba(28,22,18,0.10)] sm:p-8">
        <p className="inline-flex items-center gap-2 rounded-full bg-vwa-dark/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-vwa-dark/60">
          Partenaires &amp; Mécènes
        </p>
        <h1 className="mt-4 text-3xl font-extrabold text-vwa-dark sm:text-4xl">
          Relations partenaires
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-vwa-dark/70 sm:text-base">
          Suivez les demandes reçues, gérez les fiches partenaires et conservez
          une vue claire des contributions. Vous êtes connecté avec le rôle{" "}
          <strong className="text-vwa-dark">{roleLabel}</strong>.
        </p>

        {!canReadFinancial && (
          <p className="mt-4 rounded-xl bg-vwa-background/70 px-4 py-3 text-xs text-vwa-dark/60">
            Les montants financiers ne sont pas affichés pour votre rôle. Ils
            restent accessibles à la trésorerie et à la présidence.
          </p>
        )}
      </section>

      {stats === null ? (
        <div className="rounded-[1.5rem] border border-vwa-terracotta/25 bg-vwa-terracotta/5 p-5 text-sm text-vwa-terracotta">
          Les statistiques ne sont pas disponibles : la base de données est
          momentanément injoignable. Les autres espaces restent accessibles.
        </div>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Partenaires actifs"
            value={stats.activePartners}
            hint={`dont ${stats.activeMecenes} mécène${stats.activeMecenes > 1 ? "s" : ""}`}
            icon={BuildingOffice2Icon}
          />
          <StatCard
            label="Demandes reçues"
            value={stats.totalRequests}
            hint={`${stats.pendingRequests} en attente de qualification`}
            icon={InboxArrowDownIcon}
          />
          <StatCard
            label="En négociation"
            value={stats.negotiating}
            hint={`${stats.renewalsDue} renouvellement${stats.renewalsDue > 1 ? "s" : ""} sous 60 jours`}
            icon={ClockIcon}
          />
          <StatCard
            label={canReadFinancial ? "Montants confirmés" : "Contributions"}
            value={
              canReadFinancial
                ? new Intl.NumberFormat("fr-FR", {
                    style: "currency",
                    currency: "EUR",
                    maximumFractionDigits: 0,
                  }).format(stats.confirmedAmount ?? 0)
                : `${stats.inKindCount + stats.skillsCount}`
            }
            hint={`${stats.inKindCount} en nature · ${stats.skillsCount} en compétences`}
            icon={BanknotesIcon}
          />
        </section>
      )}

      <section className="grid gap-5 lg:grid-cols-2">
        <Link
          href="/admin/partenariats/demandes"
          className="group rounded-[2rem] border border-vwa-background/80 bg-white/95 p-6 shadow-[0_18px_45px_rgba(28,22,18,0.10)] transition hover:-translate-y-1 hover:shadow-[0_28px_70px_rgba(28,22,18,0.16)] sm:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-vwa-primary/10 text-vwa-primary">
              <InboxArrowDownIcon className="h-7 w-7" />
            </div>
            <ArrowRightIcon className="h-5 w-5 text-vwa-dark/35 transition group-hover:translate-x-1 group-hover:text-vwa-primary" />
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-vwa-dark">
            Suivi des demandes
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-vwa-dark/70">
            Tableau filtrable et vue kanban, notes internes, attribution à un
            responsable et export CSV.
          </p>
        </Link>

        <Link
          href="/admin/partenariats/partenaires"
          className="group rounded-[2rem] border border-vwa-background/80 bg-white/95 p-6 shadow-[0_18px_45px_rgba(28,22,18,0.10)] transition hover:-translate-y-1 hover:shadow-[0_28px_70px_rgba(28,22,18,0.16)] sm:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-vwa-accent/10 text-vwa-accent">
              <BuildingOffice2Icon className="h-7 w-7" />
            </div>
            <ArrowRightIcon className="h-5 w-5 text-vwa-dark/35 transition group-hover:translate-x-1 group-hover:text-vwa-primary" />
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-vwa-dark">
            Fiches partenaires
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-vwa-dark/70">
            Créez les fiches, renseignez la nature du soutien et contrôlez ce qui
            apparaît publiquement sur le site.
          </p>
        </Link>

        <Link
          href="/admin/partenariats/niveaux"
          className="group rounded-[2rem] border border-vwa-background/80 bg-white/95 p-6 shadow-[0_18px_45px_rgba(28,22,18,0.10)] transition hover:-translate-y-1 hover:shadow-[0_28px_70px_rgba(28,22,18,0.16)] sm:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-vwa-green/10 text-vwa-green">
              <BanknotesIcon className="h-7 w-7" />
            </div>
            <ArrowRightIcon className="h-5 w-5 text-vwa-dark/35 transition group-hover:translate-x-1 group-hover:text-vwa-primary" />
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-vwa-dark">
            Niveaux de partenariat
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-vwa-dark/70">
            Décrivez les contreparties proposées. Rien n&apos;apparaît sur le
            site tant qu&apos;un niveau n&apos;a pas été rendu visible.
          </p>
        </Link>
      </section>

      {activities.length > 0 && (
        <section className="rounded-[2rem] border border-vwa-background/80 bg-white/95 p-6 shadow-[0_18px_45px_rgba(28,22,18,0.10)]">
          <h2 className="text-lg font-extrabold text-vwa-dark">
            Dernières activités
          </h2>
          <ul className="mt-4 divide-y divide-vwa-dark/8">
            {activities.map((activity) => (
              <li
                key={String(activity._id)}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <span className="text-sm text-vwa-dark/80">{activity.summary}</span>
                <span className="text-xs text-vwa-dark/45">
                  {activity.actorEmail ? `${activity.actorEmail} · ` : ""}
                  {new Intl.DateTimeFormat("fr-FR", {
                    dateStyle: "short",
                    timeStyle: "short",
                  }).format(new Date(activity.createdAt))}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {stats !== null && stats.totalRequests === 0 && (
        <p className="rounded-[1.5rem] bg-vwa-background/60 px-5 py-4 text-sm text-vwa-dark/60">
          Aucune demande n&apos;a encore été déposée. Les statuts disponibles pour
          le suivi sont : {Object.values(REQUEST_STATUS_LABELS).slice(0, 4).join(", ")}…
        </p>
      )}
    </div>
  );
}

export const metadata = {
  title: "Partenaires & Mécènes | Administration",
};

export type { RequestStatus };
