// app/api/admin/partenariats/partenaires/route.ts
// =========================================================
// Liste et création des fiches partenaires.
// =========================================================

import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Partner from "@/models/Partner";
import PartnershipActivity from "@/models/PartnershipActivity";
import { requirePermission } from "@/lib/admin-guard";
import {
  PARTNER_CATEGORIES,
  PARTNER_STATUSES,
  SUPPORT_TYPES,
  isOneOf,
  type SupportType,
} from "@/lib/partnerships/constants";

/** Slug stable, sans accents ni caractères spéciaux. */
function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function GET() {
  const guard = await requirePermission("partners:read");
  if (!guard.ok) return guard.response;

  try {
    await connectToDatabase();

    const partners = await Partner.find()
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    return NextResponse.json({ success: true, partners });
  } catch (error) {
    console.error("GET /api/admin/partenariats/partenaires", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const guard = await requirePermission("partners:write");
  if (!guard.ok) return guard.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, error: "Requête invalide." },
      { status: 400 }
    );
  }

  const name = String(body.name ?? "").trim();
  if (name.length < 2) {
    return NextResponse.json(
      { success: false, error: "Le nom du partenaire est requis." },
      { status: 400 }
    );
  }

  const category = body.category;
  if (!isOneOf(PARTNER_CATEGORIES, category)) {
    return NextResponse.json(
      { success: false, error: "Catégorie inconnue." },
      { status: 400 }
    );
  }

  const status = isOneOf(PARTNER_STATUSES, body.status) ? body.status : "en_cours";

  const supportTypes = Array.isArray(body.supportTypes)
    ? body.supportTypes.filter((value): value is SupportType =>
        isOneOf(SUPPORT_TYPES, value)
      )
    : [];

  try {
    await connectToDatabase();

    // Unicité du slug : on suffixe plutôt que de refuser la création.
    const base = slugify(name) || "partenaire";
    let slug = base;
    let suffix = 2;

    while (await Partner.exists({ slug })) {
      slug = `${base}-${suffix}`;
      suffix += 1;
    }

    const partner = await Partner.create({
      name,
      slug,
      category,
      status,
      supportTypes,
      shortDescription: String(body.shortDescription ?? "").trim().slice(0, 400),
      description: String(body.description ?? "").trim(),
      supportSummary: String(body.supportSummary ?? "").trim().slice(0, 400),
      websiteUrl: String(body.websiteUrl ?? "").trim(),
      logoUrl: String(body.logoUrl ?? "").trim(),
      logoAlt: String(body.logoAlt ?? "").trim(),
      contactName: String(body.contactName ?? "").trim(),
      contactEmail: String(body.contactEmail ?? "").trim().toLowerCase(),
      contactPhone: String(body.contactPhone ?? "").trim(),
      internalNotes: String(body.internalNotes ?? "").trim(),
      displayOrder: Number(body.displayOrder ?? 0) || 0,
      // Publication et autorisation du logo restent volontairement à false :
      // elles exigent une action explicite, distincte de la création.
      isPublished: false,
      logoUsageAuthorized: false,
    });

    await PartnershipActivity.create({
      partner: partner._id,
      type: "creation",
      summary: `Fiche partenaire créée : ${name}`,
      actorEmail: guard.session.email,
      actorRole: guard.session.role,
    }).catch(() => undefined);

    return NextResponse.json({ success: true, partner }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/partenariats/partenaires", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de la création." },
      { status: 500 }
    );
  }
}
