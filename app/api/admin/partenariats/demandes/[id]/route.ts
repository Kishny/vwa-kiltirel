// app/api/admin/partenariats/demandes/[id]/route.ts
// =========================================================
// Lecture, mise à jour et suppression d'une demande.
// Chaque changement de statut, attribution ou note laisse une
// trace dans PartnershipActivity.
// =========================================================

import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import PartnershipRequest from "@/models/PartnershipRequest";
import PartnershipActivity from "@/models/PartnershipActivity";
import { requirePermission } from "@/lib/admin-guard";
import { sessionHasPermission } from "@/lib/permissions";
import {
  REQUEST_STATUSES,
  REQUEST_STATUS_LABELS,
  isOneOf,
  type RequestStatus,
} from "@/lib/partnerships/constants";

type Params = { params: Promise<{ id: string }> };

function invalidId() {
  return NextResponse.json(
    { success: false, error: "Identifiant invalide." },
    { status: 400 }
  );
}

export async function GET(_request: Request, { params }: Params) {
  const guard = await requirePermission("requests:read");
  if (!guard.ok) return guard.response;

  const { id } = await params;
  if (!isValidObjectId(id)) return invalidId();

  try {
    await connectToDatabase();

    const canReadFinancial = sessionHasPermission(
      guard.session,
      "contributions:read_financial"
    );

    const [demande, activities] = await Promise.all([
      PartnershipRequest.findById(id)
        .select(canReadFinancial ? "" : "-estimatedAmount")
        .lean(),
      PartnershipActivity.find({ request: id })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
    ]);

    if (!demande) {
      return NextResponse.json(
        { success: false, error: "Demande introuvable." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      canReadFinancial,
      demande,
      activities,
    });
  } catch (error) {
    console.error("GET /api/admin/partenariats/demandes/[id]", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}

type PatchBody = {
  status?: string;
  assignedToEmail?: string | null;
  nextFollowUpAt?: string | null;
  note?: string;
};

export async function PATCH(request: Request, { params }: Params) {
  const guard = await requirePermission("requests:write");
  if (!guard.ok) return guard.response;

  const { id } = await params;
  if (!isValidObjectId(id)) return invalidId();

  let body: PatchBody;
  try {
    body = (await request.json()) as PatchBody;
  } catch {
    return NextResponse.json(
      { success: false, error: "Requête invalide." },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();

    const current = await PartnershipRequest.findById(id)
      .select("status assignedToEmail organizationName")
      .lean<{
        status?: RequestStatus;
        assignedToEmail?: string | null;
        organizationName?: string;
      } | null>();

    if (!current) {
      return NextResponse.json(
        { success: false, error: "Demande introuvable." },
        { status: 404 }
      );
    }

    const updates: Record<string, unknown> = {};
    const journal: { type: string; summary: string; from?: string; to?: string }[] = [];

    // --- Statut ---
    if (body.status !== undefined) {
      if (!isOneOf(REQUEST_STATUSES, body.status)) {
        return NextResponse.json(
          { success: false, error: "Statut inconnu." },
          { status: 400 }
        );
      }

      if (body.status !== current.status) {
        updates.status = body.status;
        journal.push({
          type: "changement_statut",
          summary: `Statut : ${
            REQUEST_STATUS_LABELS[current.status ?? "nouvelle"]
          } → ${REQUEST_STATUS_LABELS[body.status]}`,
          from: current.status,
          to: body.status,
        });
      }
    }

    // --- Attribution ---
    if (body.assignedToEmail !== undefined) {
      const assigned = sessionHasPermission(guard.session, "requests:assign");

      if (!assigned) {
        return NextResponse.json(
          { success: false, error: "Droits insuffisants pour attribuer une demande." },
          { status: 403 }
        );
      }

      const value = body.assignedToEmail?.trim().toLowerCase() || null;

      if (value !== (current.assignedToEmail ?? null)) {
        updates.assignedToEmail = value;
        journal.push({
          type: "attribution",
          summary: value
            ? `Demande attribuée à ${value}`
            : "Attribution retirée",
          from: current.assignedToEmail ?? "",
          to: value ?? "",
        });
      }
    }

    // --- Relance ---
    if (body.nextFollowUpAt !== undefined) {
      const date = body.nextFollowUpAt ? new Date(body.nextFollowUpAt) : null;

      if (date && Number.isNaN(date.getTime())) {
        return NextResponse.json(
          { success: false, error: "Date de relance invalide." },
          { status: 400 }
        );
      }

      updates.nextFollowUpAt = date;
      journal.push({
        type: "relance",
        summary: date
          ? `Relance prévue le ${new Intl.DateTimeFormat("fr-FR").format(date)}`
          : "Relance annulée",
      });
    }

    if (Object.keys(updates).length > 0) {
      await PartnershipRequest.updateOne({ _id: id }, { $set: updates });
    }

    // --- Note interne ---
    const note = body.note?.trim();
    if (note) {
      journal.push({ type: "note", summary: "Note interne ajoutée" });
      await PartnershipActivity.create({
        request: id,
        type: "note",
        summary: "Note interne",
        body: note.slice(0, 5000),
        actorEmail: guard.session.email,
        actorRole: guard.session.role,
      });
    }

    await Promise.all(
      journal
        .filter((entry) => entry.type !== "note")
        .map((entry) =>
          PartnershipActivity.create({
            request: id,
            type: entry.type,
            summary: entry.summary,
            fromValue: entry.from ?? "",
            toValue: entry.to ?? "",
            actorEmail: guard.session.email,
            actorRole: guard.session.role,
          })
        )
    );

    const demande = await PartnershipRequest.findById(id).lean();

    return NextResponse.json({ success: true, demande });
  } catch (error) {
    console.error("PATCH /api/admin/partenariats/demandes/[id]", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const guard = await requirePermission("requests:delete");
  if (!guard.ok) return guard.response;

  const { id } = await params;
  if (!isValidObjectId(id)) return invalidId();

  try {
    await connectToDatabase();

    const deleted = await PartnershipRequest.findByIdAndDelete(id).lean();

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Demande introuvable." },
        { status: 404 }
      );
    }

    // Le journal est conservé : il doit rester possible de savoir
    // qu'une demande a existé et qui l'a supprimée.
    await PartnershipActivity.create({
      type: "changement_statut",
      summary: "Demande supprimée définitivement",
      actorEmail: guard.session.email,
      actorRole: guard.session.role,
    }).catch(() => undefined);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/partenariats/demandes/[id]", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}
