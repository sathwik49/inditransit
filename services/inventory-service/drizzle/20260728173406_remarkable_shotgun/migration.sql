CREATE TYPE "berth" AS ENUM('LOWER', 'MIDDLE', 'UPPER', 'SIDE LOWER', 'SIDE UPPER');--> statement-breakpoint
CREATE TYPE "coach_type" AS ENUM('SL', '3A', '2A', '1A', 'GEN', 'CC', '2S');--> statement-breakpoint
CREATE TYPE "day_of_week" AS ENUM('MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN');--> statement-breakpoint
CREATE TABLE "coaches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"coach_no" text NOT NULL,
	"coach_type" "coach_type" NOT NULL,
	"seat_count" integer NOT NULL,
	"train_no" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "routes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"stop_number" integer NOT NULL,
	"arrival_time" time,
	"departure_time" time,
	"distance_from_source" integer NOT NULL,
	"day_number" integer DEFAULT 1 NOT NULL,
	"train_id" uuid NOT NULL,
	"station_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "schedules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"is_cancelled" boolean DEFAULT false NOT NULL,
	"train_no" text NOT NULL,
	"journey_date" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "seat_layouts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"seat_no" integer NOT NULL,
	"berth" "berth" NOT NULL,
	"coach_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "stations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"code" text NOT NULL UNIQUE,
	"name" text NOT NULL,
	"city" text NOT NULL,
	"state" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "trains" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"train_no" text NOT NULL UNIQUE,
	"train_name" text NOT NULL,
	"type" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"running_days" "day_of_week"[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "coaches" ADD CONSTRAINT "coaches_train_no_trains_train_no_fkey" FOREIGN KEY ("train_no") REFERENCES "trains"("train_no");--> statement-breakpoint
ALTER TABLE "routes" ADD CONSTRAINT "routes_train_id_trains_id_fkey" FOREIGN KEY ("train_id") REFERENCES "trains"("id");--> statement-breakpoint
ALTER TABLE "routes" ADD CONSTRAINT "routes_station_id_stations_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id");--> statement-breakpoint
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_train_no_trains_train_no_fkey" FOREIGN KEY ("train_no") REFERENCES "trains"("train_no");--> statement-breakpoint
ALTER TABLE "seat_layouts" ADD CONSTRAINT "seat_layouts_coach_id_coaches_id_fkey" FOREIGN KEY ("coach_id") REFERENCES "coaches"("id");