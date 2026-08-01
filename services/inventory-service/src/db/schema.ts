import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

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
  "WINDOW",
  "AISLE",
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

export const seatStatusEnum = pgEnum("seat_status", [
  "AVAILABLE",
  "LOCKED",
  "BOOKED",
  "BLOCKED",
]);

export const trains = pgTable("trains", {
  id: uuid("id").defaultRandom().primaryKey(),
  trainNo: text("train_no").notNull().unique(),
  trainName: text("train_name").notNull(),
  type: text("type").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  runningDays: dayOfWeekEnum("running_days").array().notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});

export const stations = pgTable("stations", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  isActive: boolean("is_active").default(true).notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});

export const routes = pgTable(
  "routes",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    trainId: uuid("train_id")
      .references(() => trains.id)
      .notNull(),

    stationId: uuid("station_id")
      .references(() => stations.id)
      .notNull(),

    stopNumber: integer("stop_number").notNull(),
    arrivalTime: timestamp("arrival_time"),
    departureTime: timestamp("departure_time"),
    distanceFromSource: integer("distance_from_source").notNull(),
    dayNumber: integer("day_number").default(1).notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow(),
  },
  (table) => [uniqueIndex().on([table.trainId, table.stopNumber])],
);

export const coaches = pgTable(
  "coaches",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    trainId: uuid("train_id")
      .references(() => trains.id)
      .notNull(),

    coachNo: text("coach_no").notNull(),
    coachType: coachTypeEnum("coach_type").notNull(),
    seatCount: integer("seat_count").notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow(),
  },
  (table) => [uniqueIndex().on([table.trainId, table.coachNo])],
);

export const seatLayouts = pgTable(
  "seat_layouts",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    coachId: uuid("coach_id")
      .references(() => coaches.id)
      .notNull(),

    seatNo: integer("seat_no").notNull(),
    berth: berthEnum("berth").notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow(),
  },
  (table) => [uniqueIndex().on([table.coachId, table.seatNo])],
);

export const schedules = pgTable(
  "schedules",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    trainId: uuid("train_id")
      .references(() => trains.id, { onDelete: "cascade" })
      .notNull(),

    isCancelled: boolean("is_cancelled").default(false).notNull(),

    journeyDate: timestamp("journey_date", { withTimezone: true }).notNull(),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [uniqueIndex().on(table.trainId, table.journeyDate)],
);

export const seatInventory = pgTable(
  "seat_inventory",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    scheduleId: uuid("schedule_id")
      .references(() => schedules.id, { onDelete: "cascade" })
      .notNull(),

    seatId: uuid("seat_id")
      .references(() => seatLayouts.id, { onDelete: "cascade" })
      .notNull(),

    status: seatStatusEnum("status").default("AVAILABLE").notNull(),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    uniqueIndex("seat_schedule_segment_idx").on(table.scheduleId, table.seatId),
    index().on(table.scheduleId),
    index().on(table.status),
  ],
);

export const bookedSeats = pgTable(
  "booked_seats",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    scheduleId: uuid("schedule_id")
      .references(() => schedules.id, { onDelete: "cascade" })
      .notNull(),

    seatId: uuid("seat_id")
      .references(() => seatLayouts.id, { onDelete: "cascade" })
      .notNull(),

    fromStopNumber: integer("from_stop_number").notNull(),
    toStopNumber: integer("to_stop_number").notNull(),
    bookingId: uuid("booking_id").notNull(),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [index().on(table.scheduleId), index().on(table.seatId)],
);

export const lockedSeats = pgTable(
  "locked_seats",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    scheduleId: uuid("schedule_id")
      .references(() => schedules.id, { onDelete: "cascade" })
      .notNull(),

    seatId: uuid("seat_id")
      .references(() => seatLayouts.id, { onDelete: "cascade" })
      .notNull(),

    lockId: uuid("lock_id").notNull(),
    fromStopNumber: integer("from_stop_number").notNull(),
    toStopNumber: integer("to_stop_number").notNull(),
    lockedUntil: timestamp("locked_until", { withTimezone: true }).notNull(),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [index().on(table.scheduleId), index().on(table.lockedUntil)],
);
