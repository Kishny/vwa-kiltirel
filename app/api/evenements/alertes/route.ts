// app/api/evenements/alertes/route.ts
// =========================================================
// Demande d'alerte à l'ouverture des inscriptions.
//
// Ce n'est pas une inscription : la personne demande seulement à
// être prévenue. L'état de l'événement est donc revérifié ici, côté
// serveur, et non supposé depuis le formulaire. Deux refus :
//
//  - l'événement n'existe pas ou n'est pas publié ;
//  - ses inscriptions sont déjà ouvertes, auquel cas il n'y a rien
//    à attendre et la personne doit s'inscrire pour de bon.
// =========================================================

import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import EventAlert from "@/models/EventAlert";
import { getPublicEventBySlug } from "@/lib/events-repository";
import { isValidEmail } from "@/lib/validators/email";
import { consumeRateLimit, getClientIp } from "@/lib/rate-limit";

type Body = {
  eventSlug?: string;
  firstName?: string;
  email?: string;
  consent?: boolean;
  /** Champ piège : rempli, c'est un robot. */
  website?: string;
};

const RATE_LIMIT = { windowMs: 60 * 60 * 1000, max: 10 };

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json(
      { success: false, error: "Requête invalide." },
      { status: 400 },
    );
  }

  // Le piège répond comme un succès : un robot qui reçoit une erreur
  // réessaie en changeant de tactique.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ success: true }, { status: 200 });
  }

  const eventSlug = String(body.eventSlug || "").trim().toLowerCase();
  const firstName = String(body.firstName || "").trim().slice(0, 80);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 180);

  if (body.consent !== true) {
    return NextResponse.json(
      { success: false, error: "Votre accord est nécessaire pour vous prévenir." },
      { status: 400 },
    );
  }

  if (!firstName) {
    return NextResponse.json(
      { success: false, error: "Indiquez votre prénom." },
      { status: 400 },
    );
  }

  if (!email || !isValidEmail(email)) {
    return NextResponse.json(
      { success: false, error: "Cette adresse e-mail n'est pas valide." },
      { status: 400 },
    );
  }

  const ip = getClientIp(request.headers);
  const verdict = await consumeRateLimit(`event-alert:${ip || "inconnu"}`, RATE_LIMIT);

  if (!verdict.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: "Trop de demandes en peu de temps. Réessayez dans un moment.",
      },
      { status: 429 },
    );
  }

  // L'état de l'événement se vérifie ici : le formulaire peut mentir.
  const event = await getPublicEventBySlug(eventSlug);

  if (!event) {
    return NextResponse.json(
      { success: false, error: "Cet événement est introuvable." },
      { status: 404 },
    );
  }

  const inscriptionsOuvertes = Boolean(event.paymentUrl) && !event.isPreview;

  if (inscriptionsOuvertes) {
    return NextResponse.json(
      {
        success: false,
        error:
          "Les inscriptions de cet événement sont déjà ouvertes : vous pouvez vous inscrire directement.",
      },
      { status: 409 },
    );
  }

  try {
    await connectToDatabase();

    // Une seconde demande met à jour la première plutôt que de créer
    // un doublon, et remet notifiedAt à zéro si la personne revient.
    await EventAlert.findOneAndUpdate(
      { eventSlug, email },
      {
        $set: {
          eventSlug,
          eventTitle: event.title,
          firstName,
          email,
          consent: true,
          notifiedAt: null,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("POST /api/evenements/alertes", error);
    // Pas de faux succès : si rien n'a été enregistré, la personne
    // doit le savoir, sans quoi elle attendra un message qui ne
    // viendra jamais.
    return NextResponse.json(
      {
        success: false,
        error:
          "Votre demande n'a pas pu être enregistrée. Réessayez dans quelques instants.",
      },
      { status: 500 },
    );
  }
}
