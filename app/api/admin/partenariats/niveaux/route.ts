// app/api/admin/partenariats/niveaux/route.ts
// =========================================================
// Niveaux de partenariat : lecture et enregistrement.
//
// Les contreparties listées ici engagent l'association auprès des
// structures qui les lisent. Elles sont donc éditables, et chaque
// niveau reste masqué tant qu'il n'a pas été rendu visible
// explicitement — un niveau créé n'est pas un niveau publié.
// =========================================================

import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import PartnershipSettings from "@/models/PartnershipSettings";
import { requirePermission } from "@/lib/admin-guard";
import { getPartnershipSettings } from "@/lib/partnerships/settings";

const MAX_NIVEAUX = 8;
const MAX_CONTREPARTIES = 10;

type TierInput = {
  key?: unknown;
  name?: unknown;
  audience?: unknown;
  benefits?: unknown;
  isVisible?: unknown;
};

function texte(valeur: unknown, longueurMax: number): string {
  return typeof valeur === "string" ? valeur.trim().slice(0, longueurMax) : "";
}

export async function GET() {
  const guard = await requirePermission("partners:read");
  if (!guard.ok) return guard.response;

  const settings = await getPartnershipSettings();
  return NextResponse.json({ tiers: settings.tiers });
}

export async function PUT(request: Request) {
  const guard = await requirePermission("partners:write");
  if (!guard.ok) return guard.response;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête illisible." }, { status: 400 });
  }

  const brut = (payload as { tiers?: unknown })?.tiers;
  if (!Array.isArray(brut)) {
    return NextResponse.json(
      { error: "La liste des niveaux est absente." },
      { status: 400 }
    );
  }
  if (brut.length > MAX_NIVEAUX) {
    return NextResponse.json(
      { error: `Pas plus de ${MAX_NIVEAUX} niveaux.` },
      { status: 400 }
    );
  }

  const tiers = [];
  for (const entree of brut as TierInput[]) {
    const name = texte(entree?.name, 80);
    if (!name) {
      return NextResponse.json(
        { error: "Chaque niveau doit avoir un nom." },
        { status: 400 }
      );
    }

    const benefits = Array.isArray(entree?.benefits)
      ? (entree.benefits as unknown[])
          .map((b) => texte(b, 160))
          .filter(Boolean)
          .slice(0, MAX_CONTREPARTIES)
      : [];

    const key =
      texte(entree?.key, 40) ||
      name
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40);

    // Un niveau sans contrepartie décrite ne peut pas être publié :
    // il n'annoncerait qu'un nom.
    const isVisible = entree?.isVisible === true && benefits.length > 0;

    tiers.push({
      key,
      name,
      audience: texte(entree?.audience, 160),
      benefits,
      isVisible,
    });
  }

  try {
    await connectToDatabase();
    await PartnershipSettings.findOneAndUpdate(
      { key: "default" },
      { $set: { tiers } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return NextResponse.json({ ok: true, tiers });
  } catch (error) {
    console.error("niveaux de partenariat : enregistrement impossible", error);
    return NextResponse.json(
      { error: "Enregistrement impossible." },
      { status: 500 }
    );
  }
}
