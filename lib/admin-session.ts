import { isRole, type Role } from "@/lib/permissions";

const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET;

if (!SESSION_SECRET) {
  throw new Error("ADMIN_SESSION_SECRET manquant dans .env.local");
}

type SessionPayload = {
  email: string;
  role: Role;
  /** Identifiant du compte AdminUser ; absent pour l'admin défini par env. */
  uid?: string;
  exp: number;
};

const encoder = new TextEncoder();

function toBase64Url(value: string) {
  return Buffer.from(value).toString("base64url");
}

function fromBase64Url(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

async function getHmacKey() {
  return globalThis.crypto.subtle.importKey(
    "raw",
    encoder.encode(SESSION_SECRET!),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/**
 * Signe une session.
 *
 * La signature historique `signAdminSession(email, expiresInSeconds)` est
 * conservée : sans troisième argument, la session reçoit le rôle technique
 * "admin", exactement comme avant l'introduction des rôles. Les sessions
 * déjà émises restent donc valides.
 */
export async function signAdminSession(
  email: string,
  expiresInSeconds = 60 * 60 * 8,
  options: { role?: Role; uid?: string } = {}
) {
  const payload: SessionPayload = {
    email,
    role: options.role ?? "admin",
    ...(options.uid ? { uid: options.uid } : {}),
    exp: Math.floor(Date.now() / 1000) + expiresInSeconds,
  };

  const encoded = toBase64Url(JSON.stringify(payload));
  const key = await getHmacKey();
  const sig = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(encoded)
  );
  const signature = Buffer.from(sig).toString("base64url");
  return `${encoded}.${signature}`;
}

export async function verifyAdminSession(token: string | undefined | null) {
  if (!token) return null;

  try {
    const lastDot = token.lastIndexOf(".");
    if (lastDot === -1) return null;

    const encoded = token.slice(0, lastDot);
    const signature = token.slice(lastDot + 1);

    const key = await getHmacKey();
    const sigBytes = Buffer.from(signature, "base64url");
    const valid = await globalThis.crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes,
      encoder.encode(encoded)
    );

    if (!valid) return null;

    const payload = JSON.parse(fromBase64Url(encoded)) as SessionPayload;

    if (!payload?.email) return null;
    // Un rôle inconnu refuse la session plutôt que de lui accorder
    // un accès par défaut.
    if (!isRole(payload.role)) return null;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;

    return payload;
  } catch {
    return null;
  }
}

export type AdminSession = NonNullable<
  Awaited<ReturnType<typeof verifyAdminSession>>
>;
