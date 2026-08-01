import { and, count, eq, gt, inArray, lt, or } from "drizzle-orm";
import { db } from "../config/db.js";
import {
  bookedSeats,
  coaches,
  lockedSeats,
  schedules,
  seatInventory,
  seatLayouts,
} from "../db/schema.js";
import { BadRequestError } from "../utils/error.js";

export const getSeatAvailabilityService = async (
  scheduleId: string,
  fromStopNumber: number,
  toStopNumber: number,
) => {
  const [schedule] = await db
    .select()
    .from(schedules)
    .where(eq(schedules.id, scheduleId))
    .limit(1);

  if (!schedule) {
    throw new BadRequestError("Schedule Doesn't exist");
  }

  const allSeats = await db
    .select({
      seatId: seatInventory.seatId,
    })
    .from(seatInventory)
    .where(
      and(
        eq(seatInventory.scheduleId, scheduleId),
        eq(seatInventory.status, "AVAILABLE"),
      ),
    );

  const availableSeatsByCoach = await db.transaction(async (tx) => {
    const booked = await tx
      .select({
        seatId: bookedSeats.seatId,
      })
      .from(bookedSeats)
      .where(
        and(
          eq(bookedSeats.scheduleId, scheduleId),
          lt(bookedSeats.fromStopNumber, toStopNumber),
          gt(bookedSeats.toStopNumber, fromStopNumber),
        ),
      );

    const locked = await tx
      .select({
        seatId: lockedSeats.seatId,
      })
      .from(lockedSeats)
      .where(
        and(
          eq(lockedSeats.scheduleId, scheduleId),
          lt(lockedSeats.fromStopNumber, toStopNumber),
          gt(lockedSeats.toStopNumber, fromStopNumber),
        ),
      );

    const totalSeats = allSeats.map((seat) => seat.seatId);
    const seatsBooked = booked.map((seat) => seat.seatId);
    const seatsLocked = locked.map((seat) => seat.seatId);

    const unavailableSeats = new Set([...seatsBooked, ...seatsLocked]);

    if (unavailableSeats.size === totalSeats.length) {
      throw new BadRequestError("Seats Not Available");
    }

    const availableSeatIds = totalSeats.filter(
      (seatId) => !unavailableSeats.has(seatId),
    );

    const availableSeatsByCoach = await tx
      .select({
        coachId: seatLayouts.coachId,
        seatId: seatLayouts.id,
        berth: seatLayouts.berth,
        coachType: coaches.coachType,
        coacheNo: coaches.coachNo,
      })
      .from(seatLayouts)
      .where(inArray(seatLayouts.id, availableSeatIds))
      .innerJoin(coaches, eq(coaches.id, seatLayouts.coachId));

    return availableSeatsByCoach;
  });

  return availableSeatsByCoach;
};
