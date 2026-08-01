import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const adminRoleEnum = pgEnum("admin_role", ["SUPER_ADMIN", "ADMIN"]);

export const coachTypeEnum = pgEnum("coach_type", [
  "SL",
  "3A",
  "2A",
  "1A",
  "GEN",
  "CC",
  "2S",
]);

export const berthEnum = pgEnum("berth", [
  "LOWER",
  "MIDDLE",
  "UPPER",
  "SIDE_LOWER",
  "SIDE_UPPER",
  "CC",
  "2S",
]);

export const dayOfWeekEnum = pgEnum("day_of_week", [
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
  "SAT",
  "SUN",
]);

export const admins = pgTable("admins", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: adminRoleEnum("role").default("ADMIN").notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});
