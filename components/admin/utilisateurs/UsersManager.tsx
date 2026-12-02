"use client";

import { useEffect, useState } from "react";
import {
  PlusIcon,
  XMarkIcon,
  PaperAirplaneIcon,
  TrashIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { ROLES, ROLE_LABELS, ROLE_DESCRIPTIONS, type Role } from "@/lib/permissions";

export type AdminAccount = {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  isActive: boolean;
  hasPassword: boolean;
  lastLoginAt: string | null;
  invitationExpiresAt: string | null;
};

const input =
  "w-full rounded-xl border border-vwa-dark/12 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-vwa-primary focus:ring-2 focus:ring-vwa-primary/15";
const label = "mb-1.5 block text-xs font-medium text-vwa-dark/65";

function formatDate(value: string | null): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function UsersManager({
  initialUsers,
  currentEmail,
  canWrite,
}: {
  initialUsers: AdminAccount[];
  currentEmail: string | null;
  canWrite: boolean;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "ok" | "ko"; text: string } | null>(
    null
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "secretariat" as Role,
  });

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 8000);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function create() {
    setBusy(true);
    setFieldErrors({});

    try {
      const response = await fetch("/api/admin/utilisateurs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        setFieldErrors(result?.fieldErrors ?? {});
        setFeedback({ tone: "ko", text: result?.error ?? "Création impossible." });
        return;
      }

      setUsers((current) => [...current, result.user]);
      setCreating(false);
      setDraft({ firstName: "", lastName: "", email: "", role: "secretariat" });

      // Le compte est créé même si l'e-mail n'est pas parti : on le dit,
      // plutôt que d'annoncer une invitation qui n'a pas été envoyée.
      setFeedback(
        result.emailSent
          ? {
              tone: "ok",
              text: `Compte créé. Une invitation vient d'être envoyée à ${result.user.email}, valable 7 jours.`,
            }
          : {
              tone: "ko",
              text: `Compte créé, mais l'invitation n'a pas pu être envoyée (${result.emailError ?? "erreur inconnue"}). Utilisez « Renvoyer le lien » une fois le problème corrigé.`,
            }
      );
    } catch {
      setFeedback({ tone: "ko", text: "Connexion impossible." });
    } finally {
      setBusy(false);
    }
  }

  async function patch(id: string, payload: Record<string, unknown>, okText: string) {
    setBusy(true);

    try {
      const response = await fetch(`/api/admin/utilisateurs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        setFeedback({ tone: "ko", text: result?.error ?? "Opération impossible." });
        return;
      }

      if (result.user) {
        setUsers((current) =>
          current.map((u) => (u._id === id ? { ...u, ...result.user } : u))
        );
      }

      setFeedback({ tone: "ok", text: okText });
    } catch {
      setFeedback({ tone: "ko", text: "Connexion impossible." });
    } finally {
      setBusy(false);
    }
  }

  async function remove(user: AdminAccount) {
    if (
      !window.confirm(
        `Supprimer définitivement le compte de ${user.firstName} ${user.lastName} ? Cette personne n'a jamais ouvert de session.`
      )
    ) {
      return;
    }

    setBusy(true);

    try {
      const response = await fetch(`/api/admin/utilisateurs/${user._id}`, {
        method: "DELETE",
      });
      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        setFeedback({ tone: "ko", text: result?.error ?? "Suppression impossible." });
        return;
      }

      setUsers((current) => current.filter((u) => u._id !== user._id));
      setFeedback({ tone: "ok", text: "Compte supprimé." });
    } catch {
      setFeedback({ tone: "ko", text: "Connexion impossible." });
    } finally {
      setBusy(false);
    }
  }

  const pending = users.filter((u) => !u.hasPassword).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-vwa-dark/60">
          {users.length} compte{users.length > 1 ? "s" : ""} nominatif
          {users.length > 1 ? "s" : ""}
          {pending > 0 && ` · ${pending} en attente d'activation`}
        </p>

        {canWrite && (
          <button
            type="button"
            onClick={() => {
              setFieldErrors({});
              setCreating(true);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-vwa-terracotta px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-vwa-terracotta/90"
          >
            <PlusIcon className="h-4 w-4" />
            Inviter une personne
          </button>
        )}
      </div>

      {feedback && (
        <p
          role="status"
          className={`rounded-xl px-4 py-3 text-sm ${
            feedback.tone === "ok"
              ? "bg-vwa-green/10 text-vwa-green"
              : "bg-vwa-terracotta/10 text-vwa-terracotta"
          }`}
        >
          {feedback.text}
        </p>
      )}

      {users.length === 0 ? (
        <p className="rounded-[1.25rem] bg-vwa-background/70 px-5 py-4 text-sm text-vwa-dark/60">
          Aucun compte nominatif pour l&apos;instant. Vous êtes connecté avec le
          compte technique défini par variables d&apos;environnement, qui reste
          toujours disponible même si plus aucun compte n&apos;est actif.
        </p>
      ) : (
        <ul className="space-y-3">
          {users.map((user) => {
            const isSelf =
              !!currentEmail && user.email === currentEmail.toLowerCase();

            return (
              <li
                key={user._id}
                className="rounded-[1.25rem] border border-vwa-dark/8 bg-white p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-[200px] flex-1">
                    <p className="font-semibold text-vwa-dark">
                      {user.firstName} {user.lastName}
                      {isSelf && (
                        <span className="ml-2 rounded-full bg-vwa-primary/10 px-2 py-0.5 text-[10px] font-medium text-vwa-primary">
                          vous
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-vwa-dark/55">{user.email}</p>
                    <p className="mt-1.5 text-[11px] text-vwa-dark/40">
                      Dernière connexion : {formatDate(user.lastLoginAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!user.hasPassword && (
                      <span className="rounded-full bg-vwa-accent/15 px-2.5 py-1 text-[11px] font-medium text-[#A96F22]">
                        Invitation en attente
                      </span>
                    )}

                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        user.isActive
                          ? "bg-vwa-green/12 text-vwa-green"
                          : "bg-vwa-dark/8 text-vwa-dark/50"
                      }`}
                    >
                      {user.isActive ? "Actif" : "Désactivé"}
                    </span>
                  </div>
                </div>

                {canWrite && (
                  <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-vwa-dark/6 pt-4">
                    <label className="sr-only" htmlFor={`role-${user._id}`}>
                      Rôle de {user.firstName}
                    </label>
                    <select
                      id={`role-${user._id}`}
                      value={user.role}
                      disabled={busy || isSelf}
                      onChange={(e) =>
                        patch(
                          user._id,
                          { role: e.target.value },
                          `Rôle modifié : ${ROLE_LABELS[e.target.value as Role]}.`
                        )
                      }
                      className="rounded-xl border border-vwa-dark/12 bg-white px-3 py-2 text-xs text-vwa-dark/75 outline-none transition focus:border-vwa-primary disabled:opacity-50"
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {ROLE_LABELS[role]}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        patch(
                          user._id,
                          { action: "resend" },
                          `Nouveau lien envoyé à ${user.email}.`
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-vwa-dark/12 px-3.5 py-2 text-xs font-medium text-vwa-dark/70 transition hover:border-vwa-primary/40 hover:text-vwa-primary disabled:opacity-50"
                    >
                      <PaperAirplaneIcon className="h-4 w-4" />
                      {user.hasPassword ? "Réinitialiser le mot de passe" : "Renvoyer le lien"}
                    </button>

                    <button
                      type="button"
                      disabled={busy || isSelf}
                      onClick={() =>
                        patch(
                          user._id,
                          { isActive: !user.isActive },
                          user.isActive
                            ? "Compte désactivé : l'accès est coupé immédiatement."
                            : "Compte réactivé."
                        )
                      }
                      className="rounded-full border border-vwa-dark/12 px-3.5 py-2 text-xs font-medium text-vwa-dark/70 transition hover:border-vwa-terracotta/40 hover:text-vwa-terracotta disabled:opacity-50"
                    >
                      {user.isActive ? "Désactiver" : "Réactiver"}
                    </button>

                    {!user.lastLoginAt && !isSelf && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => remove(user)}
                        aria-label={`Supprimer le compte de ${user.firstName}`}
                        className="rounded-full p-2 text-vwa-dark/35 transition hover:bg-vwa-terracotta/8 hover:text-vwa-terracotta disabled:opacity-50"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* ---------- Panneau d'invitation ---------- */}
      {creating && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-vwa-dark/40 backdrop-blur-sm"
          onClick={() => setCreating(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Inviter une personne"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <h2 className="text-xl font-extrabold text-vwa-dark">
                Inviter une personne
              </h2>
              <button
                type="button"
                onClick={() => setCreating(false)}
                aria-label="Fermer"
                className="rounded-full p-2 text-vwa-dark/40 transition hover:bg-vwa-dark/5"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label} htmlFor="u-first">Prénom *</label>
                  <input
                    id="u-first"
                    className={input}
                    value={draft.firstName}
                    onChange={(e) => setDraft({ ...draft, firstName: e.target.value })}
                  />
                  {fieldErrors.firstName && (
                    <p className="mt-1 text-xs text-vwa-terracotta">
                      {fieldErrors.firstName}
                    </p>
                  )}
                </div>
                <div>
                  <label className={label} htmlFor="u-last">Nom *</label>
                  <input
                    id="u-last"
                    className={input}
                    value={draft.lastName}
                    onChange={(e) => setDraft({ ...draft, lastName: e.target.value })}
                  />
                  {fieldErrors.lastName && (
                    <p className="mt-1 text-xs text-vwa-terracotta">
                      {fieldErrors.lastName}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className={label} htmlFor="u-email">Adresse e-mail *</label>
                <input
                  id="u-email"
                  type="email"
                  className={input}
                  placeholder="prenom.nom@vwakiltirel-asso.org"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                />
                <p className="mt-1 text-[11px] text-vwa-dark/45">
                  C&apos;est à cette adresse que part l&apos;invitation, et elle
                  servira d&apos;identifiant de connexion.
                </p>
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-vwa-terracotta">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <fieldset>
                <legend className={label}>Rôle *</legend>
                <div className="space-y-2">
                  {ROLES.map((role) => (
                    <label
                      key={role}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                        draft.role === role
                          ? "border-vwa-primary/40 bg-vwa-primary/5"
                          : "border-vwa-dark/10 hover:border-vwa-dark/20"
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={role}
                        checked={draft.role === role}
                        onChange={() => setDraft({ ...draft, role })}
                        className="mt-1 h-4 w-4 accent-[#1D5B6B]"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-vwa-dark">
                          {ROLE_LABELS[role]}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-vwa-dark/55">
                          {ROLE_DESCRIPTIONS[role]}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <p className="flex items-start gap-2 rounded-xl bg-vwa-background/70 px-4 py-3 text-xs leading-relaxed text-vwa-dark/65">
                <ExclamationTriangleIcon className="mt-px h-4 w-4 shrink-0 text-vwa-accent" />
                <span>
                  Aucun mot de passe n&apos;est créé ici. La personne reçoit un
                  lien valable 7 jours et choisit le sien. Vous ne le connaîtrez
                  pas.
                </span>
              </p>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-vwa-dark/8 pt-5">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="rounded-full border border-vwa-dark/15 px-5 py-2.5 text-sm font-medium text-vwa-dark/70"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={create}
                className="rounded-full bg-vwa-terracotta px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-vwa-terracotta/90 disabled:opacity-60"
              >
                {busy ? "Envoi…" : "Envoyer l’invitation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
