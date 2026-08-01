import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { config } from "./config.js";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: config.DATABASE_URL,
});

export const db = drizzle({
  client: pool,
});
