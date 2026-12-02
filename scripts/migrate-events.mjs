/**
 * Migration des événements de data/events.ts vers MongoDB.
 *
 *   node scripts/migrate-events.mjs            → aperçu, n'écrit rien
 *   node scripts/migrate-events.mjs --apply    → écrit en base
 *
 * Idempotent : l'upsert se fait sur le slug, donc rejouer le script
 * met à jour sans créer de doublon. Les slugs sont conservés à
 * l'identique — ce sont les URLs indexées par Google.
 */

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import mongoose from "mongoose";

const require = createRequire(import.meta.url);

// Charge .env.local sans dépendance supplémentaire.
try {
  const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  for (const line of env.split("\n")) {
    const match = line.match(/^([A-Z_0-9]+)=(.*)$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
  }
} catch {
  // Variables déjà présentes dans l'environnement : rien à faire.
}

const APPLY = process.argv.includes("--apply");
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("MONGODB_URI manquant (.env.local ou environnement).");
  process.exit(1);
}

const MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

/**
 * Heure de pendule : "2027-02-14T19:00:00" est stocké tel quel dans les
 * champs UTC, pour que la relecture redonne 19h00 exactement.
 * Même convention que lib/events-datetime.ts — ne pas diverger.
 */
function parseWallClock(value) {
  if (!value) return null;
  const trimmed = String(value).trim();
  const hasZone = /(?:Z|[+-]\d{2}:?\d{2})$/.test(trimmed);
  const date = new Date(hasZone ? trimmed : `${trimmed}Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Libellé français dérivé de la date, lu sur les champs UTC. */
function frenchLabel(date) {
  if (!date) return null;
  const jours = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  return `${jours[date.getUTCDay()]} ${date.getUTCDate()} ${MOIS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/**
 * Lit data/events.ts sans compilateur TypeScript : le fichier est du
 * code, mais le tableau `events` est du littéral pur. On isole le
 * littéral et on l'évalue.
 */
function loadStaticEvents() {
  const source = readFileSync(
    new URL("../data/events.ts", import.meta.url),
    "utf8"
  );

  const start = source.indexOf("export const events");
  if (start === -1) throw new Error("Tableau `events` introuvable.");

  // Le crochet du tableau se trouve APRÈS le signe égal : l'annotation
  // de type « Event[] » en contient un qu'il ne faut pas confondre.
  const equals = source.indexOf("=", start);
  if (equals === -1) throw new Error("Affectation de `events` introuvable.");

  const arrayStart = source.indexOf("[", equals);
  let depth = 0;
  let end = -1;

  for (let i = arrayStart; i < source.length; i += 1) {
    if (source[i] === "[") depth += 1;
    else if (source[i] === "]") {
      depth -= 1;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }

  if (end === -1) throw new Error("Fin du tableau `events` introuvable.");

  const literal = source.slice(arrayStart, end);
  // eslint-disable-next-line no-new-func
  return new Function(`return ${literal};`)();
}

const SiteEventSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: String,
    category: String,
    tag: String,
    startDate: Date,
    endDate: Date,
    dateLabel: String,
    timeLabel: String,
    location: String,
    price: String,
    shortDescription: String,
    description: String,
    image: String,
    paymentUrl: String,
    paymentNote: String,
    reservationNote: String,
    ticketNote: String,
    maxPlaces: Number,
    highlights: [String],
    audiencePoints: [String],
    isPreview: Boolean,
    isPublished: Boolean,
    displayOrder: Number,
    updatedByEmail: String,
  },
  { timestamps: true, collection: "events" }
);

const SiteEvent =
  mongoose.models.SiteEvent || mongoose.model("SiteEvent", SiteEventSchema);

async function main() {
  const staticEvents = loadStaticEvents();
  console.log(`${staticEvents.length} événement(s) lus dans data/events.ts\n`);

  const documents = staticEvents.map((event, index) => {
    // Le libellé reste celui d'origine quand il est prévisionnel : il
    // ne faut pas transformer « Prévu en janvier 2027 » en date ferme.
    const startDate = parseWallClock(event.startDate);
    const endDate = parseWallClock(event.endDate);

    const derived = startDate && !event.isPreview ? frenchLabel(startDate) : null;

    return {
      slug: event.slug,
      title: event.title,
      category: event.category ?? "",
      tag: event.tag ?? "",
      startDate,
      endDate,
      dateLabel: derived ?? event.date,
      timeLabel: event.time ?? "À confirmer",
      location: event.location,
      price: event.price ?? "À confirmer",
      shortDescription: event.shortDescription ?? "",
      description: event.description,
      image: event.image,
      paymentUrl: event.paymentUrl ?? "",
      paymentNote: event.paymentNote ?? "",
      reservationNote: event.reservationNote ?? "",
      ticketNote: event.ticketNote ?? "",
      maxPlaces: event.maxPlaces ?? null,
      highlights: event.highlights ?? [],
      audiencePoints: event.audiencePoints ?? [],
      isPreview: event.isPreview ?? false,
      isPublished: true,
      displayOrder: index,
    };
  });

  for (const doc of documents) {
    const iso = doc.startDate ? doc.startDate.toISOString().slice(0, 16).replace("T", " ") : "—";
    console.log(`  ${doc.slug.padEnd(32)} ${iso.padEnd(18)} ${doc.dateLabel}`);
  }

  const sansDate = documents.filter((d) => !d.startDate);
  if (sansDate.length > 0) {
    console.log(
      `\nAttention : ${sansDate.length} événement(s) sans startDate — ` +
        `ils resteront inéligibles aux résultats enrichis.`
    );
  }

  if (!APPLY) {
    console.log("\nAperçu uniquement. Relancer avec --apply pour écrire.");
    return;
  }

  await mongoose.connect(MONGODB_URI);
  console.log("\nConnecté à MongoDB.");

  let crees = 0;
  let majs = 0;

  for (const doc of documents) {
    const existing = await SiteEvent.findOne({ slug: doc.slug }).lean();

    await SiteEvent.updateOne(
      { slug: doc.slug },
      { $set: doc },
      { upsert: true }
    );

    if (existing) majs += 1;
    else crees += 1;
  }

  const total = await SiteEvent.countDocuments();
  console.log(`\n${crees} créé(s), ${majs} mis à jour. Total en base : ${total}.`);

  await mongoose.disconnect();
}

main().catch((error) => {
  console.error("\nÉchec de la migration :", error.message);
  process.exit(1);
});
