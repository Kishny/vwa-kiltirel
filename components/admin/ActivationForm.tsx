"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { EyeIcon, EyeSlashIcon, CheckCircleIcon } from "@heroicons/react/24/outline";

const field =
  "w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-[#F5EEE4] placeholder-[#E8DCCB]/35 outline-none transition focus:border-vwa-accent/60 focus:ring-2 focus:ring-vwa-accent/20";

export default function ActivationForm() {
  const token = useSearchParams().get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // Règles affichées en clair : on n'oblige pas à deviner ce qui est
  // attendu, et elles reflètent exactement la validation serveur.
  const longEnough = password.length >= 12;
  const hasLetterAndDigit = /[a-zA-Z]/.test(password) && /[0-9]/.test(password);
  const matches = password.length > 0 && password === confirm;
  const ready = longEnough && hasLetterAndDigit && matches && !saving;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const response = await fetch("/api/activation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        setError(result?.error ?? "Activation impossible.");
        return;
      }

      setDone(true);
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau.");
    } finally {
      setSaving(false);
    }
  }

  if (!token) {
    return (
      <p className="mt-6 rounded-xl bg-vwa-terracotta/15 px-4 py-3 text-sm text-[#F3B9AC]">
        Ce lien est incomplet. Ouvrez-le directement depuis l&apos;e-mail reçu,
        sans le recopier à la main.
      </p>
    );
  }

  if (done) {
    return (
      <div className="mt-6">
        <p className="flex items-start gap-2.5 rounded-xl bg-vwa-green/15 px-4 py-3.5 text-sm text-[#BFE0B0]">
          <CheckCircleIcon className="mt-px h-5 w-5 shrink-0" />
          <span>
            Votre mot de passe est enregistré. Vous pouvez maintenant vous
            connecter avec votre adresse e-mail.
          </span>
        </p>

        <Link
          href="/admin/login"
          className="mt-5 block rounded-full bg-vwa-terracotta px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-vwa-terracotta/90"
        >
          Aller à la connexion
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <div>
        <label
          htmlFor="activation-password"
          className="mb-1.5 block text-xs font-medium text-[#E8DCCB]/65"
        >
          Mot de passe
        </label>
        <div className="relative">
          <input
            id="activation-password"
            type={visible ? "text" : "password"}
            autoComplete="new-password"
            className={`${field} pr-11`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#E8DCCB]/45 transition hover:text-[#E8DCCB]/80"
          >
            {visible ? (
              <EyeSlashIcon className="h-5 w-5" />
            ) : (
              <EyeIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor="activation-confirm"
          className="mb-1.5 block text-xs font-medium text-[#E8DCCB]/65"
        >
          Confirmation
        </label>
        <input
          id="activation-confirm"
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          className={field}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
      </div>

      <ul className="space-y-1.5 text-xs">
        <Rule ok={longEnough}>Au moins 12 caractères</Rule>
        <Rule ok={hasLetterAndDigit}>Au moins une lettre et un chiffre</Rule>
        <Rule ok={matches}>Les deux saisies correspondent</Rule>
      </ul>

      {error && (
        <p role="alert" className="rounded-xl bg-vwa-terracotta/15 px-4 py-3 text-sm text-[#F3B9AC]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!ready}
        className="w-full rounded-full bg-vwa-terracotta px-6 py-3 text-sm font-semibold text-white transition hover:bg-vwa-terracotta/90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {saving ? "Enregistrement…" : "Enregistrer mon mot de passe"}
      </button>
    </form>
  );
}

function Rule({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li
      className={`flex items-center gap-2 transition ${
        ok ? "text-[#BFE0B0]" : "text-[#E8DCCB]/40"
      }`}
    >
      <span
        aria-hidden
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] ${
          ok ? "bg-vwa-green/25" : "bg-white/8"
        }`}
      >
        {ok ? "✓" : ""}
      </span>
      {children}
    </li>
  );
}
