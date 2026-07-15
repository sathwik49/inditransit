import "dotenv/config";
import { defineConfig } from "drizzle-kit";

//@ts-ignore
console.log(process.env.DATABASE_URL);

export default defineConfig({
  out: "./drizzle",
  schema: "./src/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    //@ts-ignore
    url: process.env.DATABASE_URL,
  },
});
