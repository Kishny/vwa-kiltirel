// lib/rate-limit.ts
// =========================================================
// Limiteur de débit générique, adossé au même modèle RateLimit
// que la protection de connexion admin.
//
// Différence avec lib/admin-rate-limit.ts : celui-ci compte les
// tentatives réussies autant que les échouées. Pour un formulaire
// public, ce qu'il faut freiner, c'est le volume d'envois — pas
// seulement les erreurs.
// =========================================================

import { connectToDatabase } from "@/lib/mongodb";
import RateLimit from "@/models/RateLimit";

export type RateLimitOptions = {
  /** Fenêtre glissante, en millisecondes. */
  windowMs: number;
  /** Nombre d'actions tolérées dans la fenêtre. */
  max: number;
};

export type RateLimitVerdict = {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
};

/**
 * Enregistre une tentative et renvoie le verdict.
 *
 * En cas d'indisponibilité de la base, on laisse passer : un
 * formulaire de contact qui refuse tout le monde parce que le
 * compteur est en panne cause plus de tort qu'un abus ponctuel.
 * Les autres protections (honeypot, validation, taille des champs)
 * restent actives.
 */
export async function consumeRateLimit(
  key: string,
  { windowMs, max }: RateLimitOptions
): Promise<RateLimitVerdict> {
  try {
    await connectToDatabase();

    const now = new Date();
    const expiresAt = new Date(now.getTime() + windowMs * 2);

    const record = await RateLimit.findOne({ key }).lean();

    if (!record) {
      await RateLimit.create({
        key,
        count: 1,
        firstAttemptAt: now,
        blockedUntil: null,
        expiresAt,
      });
      return { allowed: true, remaining: max - 1, retryAfterMs: 0 };
    }

    const windowStart = new Date(record.firstAttemptAt).getTime();

    // Fenêtre écoulée : on repart de zéro.
    if (now.getTime() - windowStart > windowMs) {
      await RateLimit.updateOne(
        { key },
        { $set: { count: 1, firstAttemptAt: now, blockedUntil: null, expiresAt } }
      );
      return { allowed: true, remaining: max - 1, retryAfterMs: 0 };
    }

    const nextCount = (record.count ?? 0) + 1;

    if (nextCount > max) {
      const retryAfterMs = windowStart + windowMs - now.getTime();
      return { allowed: false, remaining: 0, retryAfterMs: Math.max(0, retryAfterMs) };
    }

    await RateLimit.updateOne({ key }, { $set: { count: nextCount, expiresAt } });

    return { allowed: true, remaining: max - nextCount, retryAfterMs: 0 };
  } catch (error) {
    console.error("consumeRateLimit: compteur indisponible", error);
    return { allowed: true, remaining: max, retryAfterMs: 0 };
  }
}

/** Extrait l'IP cliente derrière le proxy Vercel. */
export function getClientIp(headers: Headers): string | null {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    null
  );
}
