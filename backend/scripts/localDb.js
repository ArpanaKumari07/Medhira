// Runs a local MongoDB for development. Data persists in backend/.data/db.
// Not needed if MONGO_URI points at Atlas or an installed MongoDB.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { MongoMemoryServer } from "mongodb-memory-server";

const dbPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".data", "db");
fs.mkdirSync(dbPath, { recursive: true });

const server = await MongoMemoryServer.create({
  instance: { port: 27017, ip: "127.0.0.1", dbPath, storageEngine: "wiredTiger" },
});
console.log(`Local MongoDB ready at ${server.getUri()} (data: ${dbPath})`);

const stop = async () => {
  await server.stop({ doCleanup: false });
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
