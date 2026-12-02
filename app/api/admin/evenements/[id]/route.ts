// app/api/admin/evenements/[id]/route.ts
// =========================================================
// Mise à jour, publication et suppression d'un événement.
//
// Deux protections du référencement :
//  - publier exige une date de début ;
//  - changer un slug déjà publié casse une URL indexée, donc
//    l'opération est refusée sauf confirmation explicite.
// =========================================================

import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import SiteEvent from "@/models/SiteEvent";
import { requirePermission } from "@/lib/admin-guard";
import { sessionHasPermission } from "@/lib/permissions";
import { validateEvent } from "@/lib/validators/eventSchema";

type Params = { params: Promise<{ id: string }> };

function invalidId() {
  return NextResponse.json(
    { success: false, error: "Identifiant invalide." },
    { status: 400 }
  );
}

export async function PATCH(request: Request, { params }: Params) {
  const guard = await requirePermission("events:write");
  if (!guard.ok) return guard.response;

  const { id } = await params;
  if (!isValidObjectId(id)) return invalidId();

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

    const current = await SiteEvent.findById(id)
      .select("slug isPublished title")
      .lean<{ slug?: string; isPublished?: boolean; title?: string } | null>();

    if (!current) {
      return NextResponse.json(
        { success: false, error: "Événement introuvable." },
        { status: 404 }
      );
    }

    // --- Publication seule (bascule rapide depuis la liste) ---
    const onlyPublication =
      Object.keys(body).length === 1 && body.isPublished !== undefined;

    if (onlyPublication) {
      if (!sessionHasPermission(guard.session, "events:publish")) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Droits insuffisants pour publier un événement. La publication relève de la présidence.",
          },
          { status: 403 }
        );
      }

      if (body.isPublished === true) {
        const full = await SiteEvent.findById(id)
          .select("startDate")
          .lean<{ startDate?: Date | null } | null>();

        if (!full?.startDate) {
          return NextResponse.json(
            {
              success: false,
              error:
                "Publication impossible : renseignez d'abord une date de début, sans laquelle l'événement n'apparaîtra pas dans les résultats enrichis de Google.",
            },
            { status: 400 }
          );
        }
      }

      await SiteEvent.updateOne(
        { _id: id },
        {
          $set: {
            isPublished: body.isPublished === true,
            updatedByEmail: guard.session.email,
          },
        }
      );

      const event = await SiteEvent.findById(id).lean();
      return NextResponse.json({ success: true, event });
    }

    // --- Mise à jour complète ---
    const wantsPublished =
      body.isPublished === undefined
        ? current.isPublished === true
        : body.isPublished === true;

    const validation = validateEvent(body, {
      requirePublishable: wantsPublished,
    });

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
    const updates: Record<string, unknown> = {
      ...data,
      updatedByEmail: guard.session.email,
    };

    // --- Slug : une URL publiée ne change pas par accident ---
    if (data.slug !== current.slug) {
      if (current.isPublished && body.confirmSlugChange !== true) {
        return NextResponse.json(
          {
            success: false,
            error: `Changer le slug modifie l'URL publique /evenements/${current.slug}, déjà indexée par Google. Confirmez explicitement si c'est voulu.`,
            needsSlugConfirmation: true,
          },
          { status: 409 }
        );
      }

      const taken = await SiteEvent.exists({ slug: data.slug, _id: { $ne: id } });
      if (taken) {
        return NextResponse.json(
          { success: false, error: "Ce slug est déjà utilisé." },
          { status: 400 }
        );
      }
    }

    if (body.isPublished !== undefined) {
      if (!sessionHasPermission(guard.session, "events:publish")) {
        return NextResponse.json(
          {
            success: false,
            error: "Droits insuffisants pour publier ou dépublier un événement.",
          },
          { status: 403 }
        );
      }
      updates.isPublished = wantsPublished;
    } else {
      delete updates.isPublished;
    }

    await SiteEvent.updateOne({ _id: id }, { $set: updates });

    const event = await SiteEvent.findById(id).lean();
    return NextResponse.json({ success: true, event });
  } catch (error) {
    console.error("PATCH /api/admin/evenements/[id]", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const guard = await requirePermission("events:publish");
  if (!guard.ok) return guard.response;

  const { id } = await params;
  if (!isValidObjectId(id)) return invalidId();

  try {
    await connectToDatabase();

    const existing = await SiteEvent.findById(id)
      .select("isPublished slug")
      .lean<{ isPublished?: boolean; slug?: string } | null>();

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Événement introuvable." },
        { status: 404 }
      );
    }

    // Supprimer une fiche en ligne fait disparaître une URL indexée :
    // on impose de la dépublier d'abord, geste réversible.
    if (existing.isPublished) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Dépubliez l'événement avant de le supprimer : son URL est actuellement en ligne et référencée.",
        },
        { status: 409 }
      );
    }

    await SiteEvent.deleteOne({ _id: id });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/evenements/[id]", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}
