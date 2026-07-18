import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
  pgEnum,
  unique,
} from "drizzle-orm/pg-core";

export const accountStatusEnum = pgEnum("account_status", [
  "ACTIVE",
  "DELETED",
  "SUSPENDED",
]);

export const accountProviderEnum = pgEnum("account_provider", [
  "GOOGLE",
  "EMAIL",
  "GITHUB",
  "X",
  "MICROSOFT",
]);

export const accounts = pgTable("accounts", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  passwordHash: text("password_hash"),
  emailVerified: boolean("email_verified").default(false).notNull(),
  lastLogin: timestamp("last_login"),
  status: accountStatusEnum("status").default("ACTIVE").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const accountProviders = pgTable(
  "account_providers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    provider: accountProviderEnum("account_provider").notNull(),
    providerId: text("providerId").notNull(),
    accountId: uuid("account_id")
      .notNull()
      .references(() => accounts.id, {
        onDelete: "cascade",
      }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [unique().on(table.provider, table.providerId)],
);

export const refreshTokens = pgTable("refresh_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  tokenHash: text("token_hash").notNull(),
  ipAddr: text("ip_addr").notNull().default(""),
  userAgent: text("user_agent").notNull().default(""),
  expiresAt: timestamp("expires_at").notNull(),
  revokedAt: timestamp("revoked_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),

  accountId: uuid("account_id")
    .notNull()
    .references(() => accounts.id, {
      onDelete: "cascade",
    }),
});
