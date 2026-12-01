"use client";

import { useEffect, useMemo, useState } from "react";
import {
  TableCellsIcon,
  ViewColumnsIcon,
  ArrowDownTrayIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import {
  REQUEST_STATUSES,
  REQUEST_STATUS_LABELS,
  REQUEST_KANBAN_COLUMNS,
  ORGANIZATION_TYPE_LABELS,
  SUPPORT_TYPE_LABELS,
  type RequestStatus,
  type OrganizationType,
  type SupportType,
} from "@/lib/partnerships/constants";

export type AdminRequest = {
  _id: string;
  organizationName: string;
  organizationType: OrganizationType;
  contactFirstName: string;
  contactLastName: string;
  contactEmail: string;
  contactPhone: string;
  contactRole: string;
  websiteUrl: string;
  supportTypes: SupportType[];
  targetProject: string;
  estimatedAmount?: number | null;
  contributionDetails: string;
  message: string;
  status: RequestStatus;
  assignedToEmail: string | null;
  createdAt: string;
};

type Props = {
  initialRequests: AdminRequest[];
  canReadFinancial: boolean;
  canWrite: boolean;
  canExport: boolean;
};

const STATUS_TONES: Record<RequestStatus, string> = {
  nouvelle: "bg-vwa-accent/15 text-vwa-accent",
  a_qualifier: "bg-vwa-accent/10 text-vwa-accent",
  contact_etabli: "bg-vwa-primary/10 text-vwa-primary",
  rendez_vous: "bg-vwa-primary/10 text-vwa-primary",
  proposition_envoyee: "bg-vwa-blueSoft/15 text-vwa-blueSoft",
  negociation: "bg-vwa-blueSoft/15 text-vwa-blueSoft",
  attente_signature: "bg-vwa-blueSoft/20 text-vwa-blueSoft",
  acceptee: "bg-vwa-green/15 text-vwa-green",
  active: "bg-vwa-green/20 text-vwa-green",
  refusee: "bg-vwa-terracotta/12 text-vwa-terracotta",
  archivee: "bg-vwa-dark/8 text-vwa-dark/55",
};

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("fr-FR", { dateStyle: "short" }).format(date);
}

export default function RequestsBoard({
  initialRequests,
  canReadFinancial,
  canWrite,
  canExport,
}: Props) {
  const [requests, setRequests] = useState(initialRequests);
  const [view, setView] = useState<"table" | "kanban">("table");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "tous">("tous");
  const [selected, setSelected] = useState<AdminRequest | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "ok" | "ko"; text: string } | null>(
    null
  );

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return requests.filter((request) => {
      if (statusFilter !== "tous" && request.status !== statusFilter) return false;
      if (!term) return true;

      return [
        request.organizationName,
        request.contactLastName,
        request.contactFirstName,
        request.contactEmail,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [requests, search, statusFilter]);

  async function patchRequest(id: string, payload: Record<string, unknown>) {
    setSaving(true);

    try {
      const response = await fetch(`/api/admin/partenariats/demandes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        setFeedback({
          tone: "ko",
          text: data?.error ?? "La modification n'a pas pu être enregistrée.",
        });
        return false;
      }

      setRequests((current) =>
        current.map((request) =>
          request._id === id ? { ...request, ...data.demande } : request
        )
      );

      if (selected?._id === id) {
        setSelected((current) => (current ? { ...current, ...data.demande } : current));
      }

      setFeedback({ tone: "ok", text: "Modification enregistrée." });
      return true;
    } catch {
      setFeedback({ tone: "ko", text: "Connexion impossible. Réessayez." });
      return false;
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Barre d'outils */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vwa-dark/35" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher une structure, un nom, un e-mail…"
            aria-label="Rechercher une demande"
            className="w-full rounded-full border border-vwa-dark/12 bg-white py-2.5 pl-9 pr-4 text-sm outline-none transition focus:border-vwa-primary focus:ring-2 focus:ring-vwa-primary/15"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as RequestStatus | "tous")
          }
          aria-label="Filtrer par statut"
          className="rounded-full border border-vwa-dark/12 bg-white px-4 py-2.5 text-sm outline-none focus:border-vwa-primary"
        >
          <option value="tous">Tous les statuts</option>
          {REQUEST_STATUSES.map((status) => (
            <option key={status} value={status}>
              {REQUEST_STATUS_LABELS[status]}
            </option>
          ))}
        </select>

        <div className="flex rounded-full bg-vwa-dark/5 p-1">
          <button
            type="button"
            onClick={() => setView("table")}
            aria-pressed={view === "table"}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              view === "table" ? "bg-white text-vwa-dark shadow-sm" : "text-vwa-dark/55"
            }`}
          >
            <TableCellsIcon className="h-4 w-4" />
            Tableau
          </button>
          <button
            type="button"
            onClick={() => setView("kanban")}
            aria-pressed={view === "kanban"}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              view === "kanban" ? "bg-white text-vwa-dark shadow-sm" : "text-vwa-dark/55"
            }`}
          >
            <ViewColumnsIcon className="h-4 w-4" />
            Kanban
          </button>
        </div>

        {canExport && (
          // Lien natif volontaire : la route renvoie un fichier à télécharger.
          // <Link> déclencherait une navigation côté client, qui n'ouvre pas
          // la boîte de téléchargement du navigateur.
          <a
            href="/api/admin/partenariats/demandes/export"
            download
            className="inline-flex items-center gap-2 rounded-full bg-vwa-dark px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-vwa-dark/90"
          >
            <ArrowDownTrayIcon className="h-4 w-4" />
            Export CSV
          </a>
        )}
      </div>

      {feedback && (
        <p
          role="status"
          className={`rounded-xl px-4 py-2.5 text-sm ${
            feedback.tone === "ok"
              ? "bg-vwa-green/10 text-vwa-green"
              : "bg-vwa-terracotta/10 text-vwa-terracotta"
          }`}
        >
          {feedback.text}
        </p>
      )}

      {filtered.length === 0 ? (
        <p className="rounded-[1.5rem] bg-white/90 px-6 py-12 text-center text-sm text-vwa-dark/55">
          {requests.length === 0
            ? "Aucune demande de partenariat pour le moment."
            : "Aucune demande ne correspond à votre recherche."}
        </p>
      ) : view === "table" ? (
        <div className="overflow-x-auto rounded-[1.5rem] border border-vwa-background/80 bg-white/95">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-vwa-dark/8 text-[11px] uppercase tracking-wide text-vwa-dark/50">
              <tr>
                <th className="px-5 py-3 font-medium">Structure</th>
                <th className="px-5 py-3 font-medium">Interlocuteur</th>
                <th className="px-5 py-3 font-medium">Soutien</th>
                {canReadFinancial && (
                  <th className="px-5 py-3 font-medium">Montant</th>
                )}
                <th className="px-5 py-3 font-medium">Statut</th>
                <th className="px-5 py-3 font-medium">Reçue le</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vwa-dark/6">
              {filtered.map((request) => (
                <tr
                  key={request._id}
                  onClick={() => {
                    setSelected(request);
                    setNote("");
                  }}
                  className="cursor-pointer transition hover:bg-vwa-background/40"
                >
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-vwa-dark">
                      {request.organizationName}
                    </p>
                    <p className="text-xs text-vwa-dark/50">
                      {ORGANIZATION_TYPE_LABELS[request.organizationType]}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="text-vwa-dark/80">
                      {request.contactFirstName} {request.contactLastName}
                    </p>
                    <p className="text-xs text-vwa-dark/50">{request.contactEmail}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-vwa-dark/65">
                    {request.supportTypes
                      .map((type) => SUPPORT_TYPE_LABELS[type])
                      .join(", ")}
                  </td>
                  {canReadFinancial && (
                    <td className="px-5 py-3.5 text-vwa-dark/75">
                      {typeof request.estimatedAmount === "number"
                        ? new Intl.NumberFormat("fr-FR", {
                            style: "currency",
                            currency: "EUR",
                            maximumFractionDigits: 0,
                          }).format(request.estimatedAmount)
                        : "—"}
                    </td>
                  )}
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${STATUS_TONES[request.status]}`}
                    >
                      {REQUEST_STATUS_LABELS[request.status]}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-vwa-dark/55">
                    {formatDate(request.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-max gap-4">
            {REQUEST_KANBAN_COLUMNS.map((status) => {
              const column = filtered.filter((request) => request.status === status);

              return (
                <div key={status} className="w-64 shrink-0">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-vwa-dark/60">
                      {REQUEST_STATUS_LABELS[status]}
                    </h3>
                    <span className="rounded-full bg-vwa-dark/8 px-2 py-0.5 text-[11px] text-vwa-dark/55">
                      {column.length}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {column.map((request) => (
                      <button
                        key={request._id}
                        type="button"
                        onClick={() => {
                          setSelected(request);
                          setNote("");
                        }}
                        className="w-full rounded-xl border border-vwa-background/80 bg-white p-3.5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <p className="text-sm font-semibold text-vwa-dark">
                          {request.organizationName}
                        </p>
                        <p className="mt-0.5 text-xs text-vwa-dark/55">
                          {request.contactFirstName} {request.contactLastName}
                        </p>
                        <p className="mt-2 text-[11px] text-vwa-dark/45">
                          {formatDate(request.createdAt)}
                        </p>
                      </button>
                    ))}

                    {column.length === 0 && (
                      <p className="rounded-xl border border-dashed border-vwa-dark/12 px-3 py-6 text-center text-[11px] text-vwa-dark/35">
                        Aucune demande
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Panneau de détail */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-vwa-dark/40 backdrop-blur-sm"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Demande de ${selected.organizationName}`}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-vwa-accent">
                  {ORGANIZATION_TYPE_LABELS[selected.organizationType]}
                </p>
                <h2 className="text-xl font-extrabold text-vwa-dark">
                  {selected.organizationName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Fermer"
                className="rounded-full p-2 text-vwa-dark/40 transition hover:bg-vwa-dark/5"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <dl className="space-y-2.5 rounded-xl bg-vwa-background/60 p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-vwa-dark/55">Interlocuteur</dt>
                <dd className="text-right font-medium text-vwa-dark">
                  {selected.contactFirstName} {selected.contactLastName}
                  {selected.contactRole ? ` — ${selected.contactRole}` : ""}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-vwa-dark/55">E-mail</dt>
                <dd className="text-right">
                  <a
                    href={`mailto:${selected.contactEmail}`}
                    className="font-medium text-vwa-primary hover:underline"
                  >
                    {selected.contactEmail}
                  </a>
                </dd>
              </div>
              {selected.contactPhone && (
                <div className="flex justify-between gap-4">
                  <dt className="text-vwa-dark/55">Téléphone</dt>
                  <dd className="text-right font-medium">{selected.contactPhone}</dd>
                </div>
              )}
              {selected.targetProject && (
                <div className="flex justify-between gap-4">
                  <dt className="text-vwa-dark/55">Projet</dt>
                  <dd className="text-right font-medium">{selected.targetProject}</dd>
                </div>
              )}
              {canReadFinancial && typeof selected.estimatedAmount === "number" && (
                <div className="flex justify-between gap-4">
                  <dt className="text-vwa-dark/55">Montant envisagé</dt>
                  <dd className="text-right font-medium">
                    {new Intl.NumberFormat("fr-FR", {
                      style: "currency",
                      currency: "EUR",
                      maximumFractionDigits: 0,
                    }).format(selected.estimatedAmount)}
                  </dd>
                </div>
              )}
            </dl>

            {selected.contributionDetails && (
              <div className="mt-4">
                <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-vwa-dark/50">
                  Nature de la contribution
                </h3>
                <p className="whitespace-pre-line text-sm text-vwa-dark/75">
                  {selected.contributionDetails}
                </p>
              </div>
            )}

            <div className="mt-4">
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-vwa-dark/50">
                Message
              </h3>
              <p className="whitespace-pre-line text-sm text-vwa-dark/75">
                {selected.message}
              </p>
            </div>

            {canWrite ? (
              <div className="mt-6 space-y-4 border-t border-vwa-dark/8 pt-5">
                <div>
                  <label
                    htmlFor="status-select"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-vwa-dark/50"
                  >
                    Statut
                  </label>
                  <select
                    id="status-select"
                    value={selected.status}
                    disabled={saving}
                    onChange={(event) =>
                      patchRequest(selected._id, { status: event.target.value })
                    }
                    className="w-full rounded-xl border border-vwa-dark/12 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-vwa-primary disabled:opacity-60"
                  >
                    {REQUEST_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {REQUEST_STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="note-field"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-vwa-dark/50"
                  >
                    Note interne
                  </label>
                  <textarea
                    id="note-field"
                    rows={3}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Compte rendu d'échange, point de vigilance…"
                    className="w-full rounded-xl border border-vwa-dark/12 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-vwa-primary"
                  />
                  <button
                    type="button"
                    disabled={saving || note.trim().length === 0}
                    onClick={async () => {
                      const ok = await patchRequest(selected._id, { note });
                      if (ok) setNote("");
                    }}
                    className="mt-2 rounded-full bg-vwa-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-vwa-primary/90 disabled:opacity-50"
                  >
                    Ajouter la note
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-6 rounded-xl bg-vwa-background/70 px-4 py-3 text-xs text-vwa-dark/60">
                Votre rôle permet la consultation, pas la modification des demandes.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
