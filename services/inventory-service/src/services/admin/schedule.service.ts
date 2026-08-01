import { eq, and, inArray } from "drizzle-orm";
import { db } from "../../config/db.js";
import {
  trains,
  schedules,
  seatLayouts,
  coaches,
  seatInventory,
} from "../../db/schema.js";
import { BadRequestError, NotFoundError } from "../../utils/error.js";
import {
  AddScheduleType,
  UpdateScheduleType,
} from "../../validations/schedule.validation.js";

const DAY_MAP: Record<
  number,
  "SUN" | "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT"
> = {
  0: "SUN",
  1: "MON",
  2: "TUE",
  3: "WED",
  4: "THU",
  5: "FRI",
  6: "SAT",
};

export const addScheduleService = async (
  trainNo: string,
  data: AddScheduleType,
) => {
  await db.transaction(async (tx) => {
    const [train] = await tx
      .select()
      .from(trains)
      .where(eq(trains.trainNo, trainNo))
      .limit(1);

    if (!train) {
      throw new BadRequestError("Train doesn't exist");
    }

    const allCoaches = await tx
      .select()
      .from(coaches)
      .where(eq(coaches.trainId, train.id));

    const coachIds = allCoaches.map((coach) => coach.id);

    const allSeats = await tx
      .select()
      .from(seatLayouts)
      .where(inArray(seatLayouts.coachId, coachIds));

    if (allSeats.length === 0) {
      throw new BadRequestError("Train has no seats.Please add seats first");
    }

    const [schedule] = await tx
      .insert(schedules)
      .values({
        trainId: train.id,
        journeyDate: new Date(data.journeyDate),
      })
      .returning();

    const seatsToInsert = allSeats.map((seat) => ({
      seatId: seat.id,
      scheduleId: schedule.id,
      status: "AVAILABLE" as const,
    }));

    await tx.insert(seatInventory).values(seatsToInsert);
  });
};

export const updateScheduleService = async (
  trainNo: string,
  scheduleId: string,
  data: UpdateScheduleType,
) => {
  const [train] = await db
    .select()
    .from(trains)
    .where(eq(trains.trainNo, trainNo))
    .limit(1);

  if (!train) throw new BadRequestError("Train doesn't exist");

  const parsedData = Object.fromEntries(
    Object.entries(data).filter(([_, value]) => value !== undefined),
  );

  await db.update(schedules).set(parsedData);
};

export const cancelScheduleService = async (
  trainNo: string,
  scheduleId: string,
) => {
  const [train] = await db
    .select()
    .from(trains)
    .where(eq(trains.trainNo, trainNo))
    .limit(1);

  if (!train) throw new BadRequestError("Train doesn't exist");

  const [cancelled] = await db
    .update(schedules)
    .set({
      isCancelled: true,
      updatedAt: new Date(),
    })
    .where(and(eq(schedules.id, scheduleId), eq(schedules.trainId, train.id)))
    .returning();

  if (!cancelled) {
    throw new NotFoundError("Schedule not found for this train");
  }

  return cancelled;
};
