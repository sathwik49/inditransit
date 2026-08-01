import {
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const preferenceBerthEnum = pgEnum("preference_berth_enum", [
  "LOWER",
  "MIDDLE",
  "UPPER",
  "SIDE_LOWER",
  "SIDE_UPPER",
]);

export const genderEnum = pgEnum("gender_enum", ["MALE", "FEMALE"]);
export const onBoardingStatus = pgEnum("onboarding_status", [
  "PENDING",
  "COMPLETED",
]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  accountId: text("account_id").notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: text("name").notNull(),
  age: text("age"),
  mobile: text("mobile"),
  gender: genderEnum(),
  onBoardingStatus: onBoardingStatus("onboarding_status")
    .notNull()
    .default("PENDING"),

  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const passengers = pgTable("passengers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  age: text("age").notNull(),
  gender: genderEnum().notNull(),

  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),

  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, {
      onDelete: "cascade",
    }),
});

export const preferences = pgTable("preferences", {
  id: uuid("id").defaultRandom().primaryKey(),
  berth: preferenceBerthEnum("berth"),
  coach: text("coach"),

  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),

  passengerId: uuid("passenger_id").references(() => passengers.id, {
    onDelete: "cascade",
  }),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  // Add Constraint on checking userId,passengerId - any one of them should be present
});
