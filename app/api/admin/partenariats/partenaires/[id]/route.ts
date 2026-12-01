// app/api/admin/partenariats/partenaires/[id]/route.ts
// =========================================================
// Mise à jour d'une fiche partenaire.
//
// La publication est séparée de la modification : elle exige la
// permission "partners:publish" ET la confirmation que l'usage du
// logo a été autorisé par la structure.
// =========================================================

import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Partner from "@/models/Partner";
import PartnershipActivity from "@/models/PartnershipActivity";
import { requirePermission } from "@/lib/admin-guard";
import { sessionHasPermission } from "@/lib/permissions";
import {
  PARTNER_CATEGORIES,
  PARTNER_STATUSES,
  SUPPORT_TYPES,
  isOneOf,
  type SupportType,
} from "@/lib/partnerships/constants";

type Params = { params: Promise<{ id: string }> };

const TEXT_FIELDS = [
  "name",
  "shortDescription",
  "description",
  "supportSummary",
  "websiteUrl",
  "logoUrl",
  "logoAlt",
  "imageUrl",
  "contactName",
  "contactEmail",
  "contactPhone",
  "internalNotes",
  "conventionUrl",
] as const;

export async function PATCH(request: Request, { params }: Params) {
  const guard = await requirePermission("partners:write");
  if (!guard.ok) return guard.response;

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return NextResponse.json(
      { success: false, error: "Identifiant invalide." },
      { status: 400 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, error: "Requête invalide." },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();

    const current = await Partner.findById(id)
      .select("name isPublished logoUsageAuthorized")
      .lean<{
        name?: string;
        isPublished?: boolean;
        logoUsageAuthorized?: boolean;
      } | null>();

    if (!current) {
      return NextResponse.json(
        { success: false, error: "Partenaire introuvable." },
        { status: 404 }
      );
    }

    const updates: Record<string, unknown> = {};

    for (const field of TEXT_FIELDS) {
      if (body[field] !== undefined) {
        updates[field] = String(body[field] ?? "").trim();
      }
    }

    if (body.category !== undefined) {
      if (!isOneOf(PARTNER_CATEGORIES, body.category)) {
        return NextResponse.json(
          { success: false, error: "Catégorie inconnue." },
          { status: 400 }
        );
      }
      updates.category = body.category;
    }

    if (body.status !== undefined) {
      if (!isOneOf(PARTNER_STATUSES, body.status)) {
        return NextResponse.json(
          { success: false, error: "Statut inconnu." },
          { status: 400 }
        );
      }
      updates.status = body.status;
    }

    if (body.supportTypes !== undefined) {
      updates.supportTypes = Array.isArray(body.supportTypes)
        ? body.supportTypes.filter((value): value is SupportType =>
            isOneOf(SUPPORT_TYPES, value)
          )
        : [];
    }

    if (body.displayOrder !== undefined) {
      updates.displayOrder = Number(body.displayOrder) || 0;
    }

    for (const dateField of ["startedAt", "endsAt", "renewalReminderAt"] as const) {
      if (body[dateField] !== undefined) {
        const raw = body[dateField];
        const date = raw ? new Date(raw as string) : null;

        if (date && Number.isNaN(date.getTime())) {
          return NextResponse.json(
            { success: false, error: `Date invalide pour ${dateField}.` },
            { status: 400 }
          );
        }
        updates[dateField] = date;
      }
    }

    if (body.logoUsageAuthorized !== undefined) {
      updates.logoUsageAuthorized = body.logoUsageAuthorized === true;
    }

    // --- Publication ---
    if (body.isPublished !== undefined) {
      if (!sessionHasPermission(guard.session, "partners:publish")) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Droits insuffisants pour publier un partenaire. La publication relève de la présidence.",
          },
          { status: 403 }
        );
      }

      const wantsPublish = body.isPublished === true;
      const authorized =
        updates.logoUsageAuthorized ?? current.logoUsageAuthorized ?? false;

      // Un logo ne peut pas apparaître sur le site sans autorisation.
      if (wantsPublish && !authorized) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Publication impossible : l'autorisation d'utilisation du logo n'est pas confirmée.",
          },
          { status: 400 }
        );
      }

      updates.isPublished = wantsPublish;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, error: "Aucune modification fournie." },
        { status: 400 }
      );
    }

    const partner = await Partner.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).lean();

    if (updates.isPublished !== undefined) {
      await PartnershipActivity.create({
        partner: id,
        type: "changement_statut",
        summary: updates.isPublished
          ? `Partenaire publié sur le site : ${current.name ?? ""}`
          : `Partenaire retiré du site : ${current.name ?? ""}`,
        actorEmail: guard.session.email,
        actorRole: guard.session.role,
      }).catch(() => undefined);
    }

    return NextResponse.json({ success: true, partner });
  } catch (error) {
    console.error("PATCH /api/admin/partenariats/partenaires/[id]", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}
