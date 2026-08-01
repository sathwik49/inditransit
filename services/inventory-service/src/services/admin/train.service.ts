import { eq } from "drizzle-orm";
import { db } from "../../config/db.js";
import { trains } from "../../db/schema.js";
import { ConflictError, BadRequestError } from "../../utils/error.js";
import {
  AddTrainType,
  UpdateTrainType,
} from "../../validations/train.validation.js";

export const addTrainDetailsService = async (data: AddTrainType) => {
  const [existingTrain] = await db
    .select()
    .from(trains)
    .where(eq(trains.trainNo, data.trainNo));

  if (existingTrain) {
    throw new ConflictError("Train No. already Exists");
  }

  await db.insert(trains).values(data);
};

export const updateTrainDetailsService = async (
  data: UpdateTrainType,
  trainNo: string,
) => {
  const [train] = await db
    .select()
    .from(trains)
    .where(eq(trains.trainNo, trainNo));

  if (!train) {
    throw new BadRequestError("Wrong Train No.");
  }

  const parsedData = Object.fromEntries(
    Object.entries(data).filter(([_, value]) => value !== undefined),
  );

  await db
    .update(trains)
    .set({ ...parsedData, trainNo: trainNo })
    .where(eq(trains.id, train.id));
};

export const deleteTrainDetailsService = async (trainNo: string) => {
  const [train] = await db
    .select()
    .from(trains)
    .where(eq(trains.trainNo, trainNo));

  if (!train) {
    throw new BadRequestError("Wrong Train No.");
  }
  await db
    .update(trains)
    .set({
      isActive: false,
    })
    .where(eq(trains.id, train.id));
};
