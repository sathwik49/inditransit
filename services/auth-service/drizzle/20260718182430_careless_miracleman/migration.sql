CREATE TYPE "account_provider" AS ENUM('GOOGLE', 'EMAIL', 'GITHUB', 'X', 'MICROSOFT');--> statement-breakpoint
CREATE TYPE "account_status" AS ENUM('ACTIVE', 'DELETED', 'SUSPENDED');--> statement-breakpoint
CREATE TABLE "account_providers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"account_provider" "account_provider" NOT NULL,
	"providerId" text NOT NULL,
	"account_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "account_providers_account_provider_providerId_unique" UNIQUE("account_provider","providerId")
);
--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"email" varchar(255) NOT NULL UNIQUE,
	"password_hash" text,
	"email_verified" boolean DEFAULT false NOT NULL,
	"last_login" timestamp,
	"status" "account_status" DEFAULT 'ACTIVE'::"account_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "outbox_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"topic" text NOT NULL,
	"event_name" text NOT NULL,
	"payload" jsonb NOT NULL,
	"aggregate_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"processed" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "refresh_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"token_hash" text NOT NULL,
	"ip_addr" text DEFAULT '' NOT NULL,
	"user_agent" text DEFAULT '' NOT NULL,
	"expires_at" timestamp NOT NULL,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"account_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE INDEX "unprocessed_events_idx" ON "outbox_events" ("created_at") WHERE "processed" = false;--> statement-breakpoint
ALTER TABLE "account_providers" ADD CONSTRAINT "account_providers_account_id_accounts_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_account_id_accounts_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;