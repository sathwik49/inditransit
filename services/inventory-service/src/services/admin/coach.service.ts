import { eq, and } from "drizzle-orm";
import { db } from "../../config/db.js";
import { trains, coaches, seatLayouts } from "../../db/schema.js";
import { BadRequestError, ConflictError } from "../../utils/error.js";
import {
  AddCoachType,
  AddSeatLayoutType,
  UpdateCoachType,
  UpdateSeatLayoutType,
} from "../../validations/coach.validation.js";

export const addTrainCoachDetailsService = async (
  data: AddCoachType,
  trainNo: string,
) => {
  const [train] = await db
    .select()
    .from(trains)
    .where(eq(trains.trainNo, trainNo));

  if (!train) {
    throw new BadRequestError("Invalid Train Number");
  }

  await db.insert(coaches).values({
    coachNo: data.coachNo,
    coachType: data.coachType,
    seatCount: data.seatCount,
    trainId: train.id,
  });
};

export const updateTrainCoachDetailsService = async (
  data: UpdateCoachType,
  trainNo: string,
  coachId: string,
) => {
  const [train] = await db
    .select()
    .from(trains)
    .where(eq(trains.trainNo, trainNo));

  if (!train) {
    throw new BadRequestError("Invalid Train Number");
  }

  const [coach] = await db
    .select()
    .from(coaches)
    .where(and(eq(coaches.trainId, train.id), eq(coaches.id, coachId)));

  if (!coach) {
    throw new BadRequestError("Coach Not found");
  }

  const parsedData = Object.fromEntries(
    Object.entries(data).filter(([_, value]) => value !== undefined),
  );

  await db
    .update(coaches)
    .set({ ...parsedData, trainId: train.id })
    .where(and(eq(coaches.trainId, train.id), eq(coaches.id, coachId)));
};

export const deleteTrainCoachDetailsService = async (
  trainNo: string,
  coachId: string,
) => {
  const [train] = await db
    .select()
    .from(trains)
    .where(eq(trains.trainNo, trainNo));

  if (!train) {
    throw new BadRequestError("Invalid Train Number");
  }

  const [coach] = await db
    .select()
    .from(coaches)
    .where(and(eq(coaches.trainId, train.id), eq(coaches.id, coachId)))
    .limit(1);

  if (!coach) {
    throw new BadRequestError("Coach Doesn't exist in the Train");
  }

  await db
    .delete(coaches)
    .where(and(eq(coaches.trainId, train.id), eq(coaches.id, coachId)));
};

export const addCoachSeatLayoutService = async (
  data: AddSeatLayoutType,
  coachId: string,
) => {
  const [coach] = await db
    .select()
    .from(coaches)
    .where(eq(coaches.id, coachId))
    .limit(1);

  if (!coach) {
    throw new BadRequestError("Coach doesn't exist");
  }

  const [existingSeat] = await db
    .select()
    .from(seatLayouts)
    .where(
      and(
        eq(seatLayouts.coachId, coachId),
        eq(seatLayouts.seatNo, data.seatNo),
      ),
    )
    .limit(1);

  if (existingSeat) {
    throw new ConflictError("Seat already exists");
  }

  await db.insert(seatLayouts).values({ ...data, coachId });
};

export const updateCoachSeatLayoutService = async (
  data: UpdateSeatLayoutType,
  coachId: string,
  seatId: string,
) => {
  const [seat] = await db
    .select()
    .from(seatLayouts)
    .where(and(eq(seatLayouts.coachId, coachId), eq(seatLayouts.id, seatId)))
    .limit(1);

  if (!seat) {
    throw new BadRequestError("Seat doesn't exist");
  }

  const parsedData = Object.fromEntries(
    Object.entries(data).filter(([_, value]) => value !== undefined),
  );

  await db
    .update(seatLayouts)
    .set(parsedData)
    .where(and(eq(seatLayouts.coachId, coachId), eq(seatLayouts.id, seatId)));
};
