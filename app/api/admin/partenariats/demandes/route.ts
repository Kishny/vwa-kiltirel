// app/api/admin/partenariats/demandes/route.ts
// =========================================================
// Liste des demandes de partenariat pour le CRM.
// Lecture réservée aux rôles portant "requests:read".
// =========================================================

import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import PartnershipRequest from "@/models/PartnershipRequest";
import { requirePermission } from "@/lib/admin-guard";
import { sessionHasPermission } from "@/lib/permissions";
import {
  REQUEST_STATUSES,
  isOneOf,
} from "@/lib/partnerships/constants";

export async function GET(request: Request) {
  const guard = await requirePermission("requests:read");
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const limit = Math.min(
    200,
    Math.max(1, parseInt(searchParams.get("limit") ?? "100", 10))
  );
  const status = searchParams.get("status");
  const search = searchParams.get("q")?.trim();

  const filter: Record<string, unknown> = {};

  if (status && isOneOf(REQUEST_STATUSES, status)) {
    filter.status = status;
  }

  if (search) {
    // Recherche simple sur les champs utiles au tri d'une liste,
    // échappée pour qu'une saisie ne devienne pas une expression régulière.
    const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(safe, "i");
    filter.$or = [
      { organizationName: regex },
      { contactLastName: regex },
      { contactEmail: regex },
    ];
  }

  try {
    await connectToDatabase();

    // Le secrétariat voit les demandes mais pas les montants annoncés :
    // la donnée financière reste cloisonnée.
    const canReadFinancial = sessionHasPermission(
      guard.session,
      "contributions:read_financial"
    );
    const projection = canReadFinancial ? "" : "-estimatedAmount";

    const [requests, total] = await Promise.all([
      PartnershipRequest.find(filter)
        .select(projection)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      PartnershipRequest.countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      canReadFinancial,
      requests,
    });
  } catch (error) {
    console.error("GET /api/admin/partenariats/demandes", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de la récupération." },
      { status: 500 }
    );
  }
}
