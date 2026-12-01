// app/api/partenariats/route.ts
// =========================================================
// Dépôt public d'une demande de partenariat.
//
// Chaîne de traitement : anti-spam -> limitation de débit ->
// validation serveur -> enregistrement -> journal -> e-mails.
//
// Point important : la réponse de succès n'est renvoyée QUE si
// l'enregistrement en base a réussi. Un échec d'envoi d'e-mail
// est signalé sans effacer la demande, mais un échec
// d'enregistrement renvoie une erreur — jamais un faux succès.
// =========================================================

import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import PartnershipRequest from "@/models/PartnershipRequest";
import PartnershipActivity from "@/models/PartnershipActivity";
import { sendBrevoMail } from "@/lib/mail";
import { consumeRateLimit, getClientIp } from "@/lib/rate-limit";
import { validatePartnershipRequest } from "@/lib/validators/partnershipSchema";
import {
  buildApplicantEmail,
  buildInternalEmail,
} from "@/lib/partnerships/emails";
import {
  getPartnershipSettings,
  resolveNotificationEmail,
} from "@/lib/partnerships/settings";

/** 5 envois par heure et par IP : large pour un usage normal, étroit pour un robot. */
const RATE_LIMIT = { windowMs: 60 * 60 * 1000, max: 5 };

/** Délai minimal de remplissage. En deçà, c'est un automate. */
const MIN_FILL_MS = 3000;

function hashIp(ip: string | null): string {
  if (!ip) return "";
  const salt = process.env.ADMIN_SESSION_SECRET || "vwa";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;

  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, error: "Requête invalide." },
      { status: 400 }
    );
  }

  // --- Anti-spam ---
  // Champ leurre, invisible pour un humain : s'il est rempli, on
  // répond un succès neutre sans rien enregistrer. Le robot croit
  // avoir réussi et ne réessaie pas.
  if (typeof body.company_website === "string" && body.company_website.trim()) {
    return NextResponse.json({ success: true }, { status: 200 });
  }

  const startedAt = Number(body.formStartedAt);
  if (Number.isFinite(startedAt) && Date.now() - startedAt < MIN_FILL_MS) {
    return NextResponse.json(
      {
        success: false,
        error: "Envoi trop rapide. Merci de vérifier votre saisie et de réessayer.",
      },
      { status: 429 }
    );
  }

  // --- Limitation de débit ---
  const ip = getClientIp(request.headers);
  const verdict = await consumeRateLimit(`partnership:${ip || "unknown"}`, RATE_LIMIT);

  if (!verdict.allowed) {
    const minutes = Math.max(1, Math.ceil(verdict.retryAfterMs / 60000));
    return NextResponse.json(
      {
        success: false,
        error: `Trop de demandes envoyées. Merci de réessayer dans ${minutes} min, ou de nous écrire directement.`,
      },
      { status: 429 }
    );
  }

  // --- Validation serveur ---
  const validation = validatePartnershipRequest(body);

  if (!validation.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Certains champs doivent être corrigés.",
        fieldErrors: validation.errors,
      },
      { status: 400 }
    );
  }

  const data = validation.data;

  // --- Enregistrement ---
  let requestId: string;

  try {
    await connectToDatabase();

    const created = await PartnershipRequest.create({
      ...data,
      privacyAcceptedAt: new Date(),
      status: "nouvelle",
      submissionIpHash: hashIp(ip),
      userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? "",
    });

    requestId = String(created._id);

    await PartnershipActivity.create({
      request: created._id,
      type: "creation",
      summary: `Demande déposée depuis le site par ${data.organizationName}`,
      actorEmail: data.contactEmail,
    }).catch(() => undefined);
  } catch (error) {
    console.error("POST /api/partenariats: enregistrement impossible", error);

    return NextResponse.json(
      {
        success: false,
        error:
          "Votre demande n'a pas pu être enregistrée. Merci de réessayer dans un instant ou de nous écrire directement.",
      },
      { status: 500 }
    );
  }

  // --- Notifications ---
  // La demande est enregistrée : un échec ici ne doit plus faire
  // échouer la requête, mais il est remonté pour que l'association
  // sache qu'un e-mail n'est pas parti.
  const settings = await getPartnershipSettings();
  const recipient = resolveNotificationEmail(settings.notificationEmail);

  let notified = true;

  try {
    const internal = buildInternalEmail(data, requestId);

    await sendBrevoMail({
      to: [
        { email: recipient, name: "Vwa Kiltirèl — Partenariats" },
        ...settings.notificationCcEmails
          .filter(Boolean)
          .map((email) => ({ email })),
      ],
      subject: internal.subject,
      htmlContent: internal.html,
      replyTo: {
        email: data.contactEmail,
        name: `${data.contactFirstName} ${data.contactLastName}`,
      },
    });
  } catch (error) {
    notified = false;
    console.error("POST /api/partenariats: notification interne échouée", error);
  }

  try {
    const applicant = buildApplicantEmail(data);

    await sendBrevoMail({
      to: [
        {
          email: data.contactEmail,
          name: `${data.contactFirstName} ${data.contactLastName}`,
        },
      ],
      subject: applicant.subject,
      htmlContent: applicant.html,
      replyTo: { email: recipient, name: "Vwa Kiltirèl" },
    });
  } catch (error) {
    console.error("POST /api/partenariats: accusé de réception échoué", error);
  }

  return NextResponse.json(
    {
      success: true,
      message:
        "Votre demande a bien été enregistrée. Nous revenons vers vous rapidement.",
      // Permet à l'interface de nuancer son message de confirmation
      // si l'accusé de réception n'a pas pu partir.
      notified,
    },
    { status: 201 }
  );
}
