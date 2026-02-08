import { JsonDB, Config } from "node-json-db";
import { resolve } from "path";

const DB_DIR = resolve(process.cwd(), "data", "db");

const databases = new Map<string, JsonDB>();

export function getDatabase(name: string): JsonDB {
  if (!databases.has(name)) {
    const db = new JsonDB(
      new Config(resolve(DB_DIR, name), true, true, "/")
    );
    databases.set(name, db);
  }
  return databases.get(name)!;
}

export function getConfigDb(): JsonDB {
  return getDatabase("config");
}

export function getIssuesDb(): JsonDB {
  return getDatabase("issues");
}

export function getAgentRunsDb(): JsonDB {
  return getDatabase("agent-runs");
}

export function getReportsMetaDb(): JsonDB {
  return getDatabase("reports-meta");
}
