// app/api/admin/evenements/route.ts
// =========================================================
// Liste et création des événements de la programmation.
// =========================================================

import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import SiteEvent from "@/models/SiteEvent";
import { requirePermission } from "@/lib/admin-guard";
import { validateEvent } from "@/lib/validators/eventSchema";

export async function GET() {
  const guard = await requirePermission("events:read");
  if (!guard.ok) return guard.response;

  try {
    await connectToDatabase();

    const events = await SiteEvent.find()
      .sort({ startDate: 1, displayOrder: 1, title: 1 })
      .lean();

    return NextResponse.json({ success: true, events });
  } catch (error) {
    console.error("GET /api/admin/evenements", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const guard = await requirePermission("events:write");
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Requête invalide." },
      { status: 400 }
    );
  }

  const validation = validateEvent(body);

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

  try {
    await connectToDatabase();

    // Le slug est une URL publique : il doit rester unique, et on
    // suffixe plutôt que de refuser la création.
    let slug = data.slug;
    let suffix = 2;

    while (await SiteEvent.exists({ slug })) {
      slug = `${data.slug}-${suffix}`;
      suffix += 1;
    }

    const created = await SiteEvent.create({
      ...data,
      slug,
      // Création toujours hors ligne : la publication est un geste
      // distinct, qui vérifie que la date de début est renseignée.
      isPublished: false,
      updatedByEmail: guard.session.email,
    });

    return NextResponse.json({ success: true, event: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/evenements", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de la création." },
      { status: 500 }
    );
  }
}
