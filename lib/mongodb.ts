import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error("Veuillez définir MONGODB_URI dans .env.local");
}

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectToDatabase() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      dbName: "vwa-kiltirel",
      // Sans borne explicite, mongoose attend 30 secondes avant
      // d'abandonner : un build lancé pendant une indisponibilité
      // de la base s'étirait d'autant à chaque page.
      serverSelectionTimeoutMS: 8000,
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    // La promesse échouée ne doit pas rester en cache : sinon une
    // coupure passagère condamnait l'instance à servir le repli
    // statique jusqu'à son recyclage, même une fois la base revenue.
    cached.promise = null;
    throw error;
  }
}