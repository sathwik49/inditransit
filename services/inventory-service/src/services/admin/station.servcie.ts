import { eq } from "drizzle-orm";
import { db } from "../../config/db.js";
import { stations } from "../../db/schema.js";
import { ConflictError, BadRequestError } from "../../utils/error.js";
import {
  AddStationType,
  UpdateStationType,
} from "../../validations/station.validation.js";

export const addStationService = async (data: AddStationType) => {
  const { code } = data;
  const [isExistingStation] = await db
    .select()
    .from(stations)
    .where(eq(stations.code, code))
    .limit(1);

  if (isExistingStation) {
    throw new ConflictError("Station Code already exists");
  }

  await db.insert(stations).values(data);
};

export const updateStationService = async (
  data: UpdateStationType,
  code: string,
) => {
  const [station] = await db
    .select()
    .from(stations)
    .where(eq(stations.code, code))
    .limit(1);

  if (!station) {
    throw new BadRequestError("Station with this Code dont exists");
  }

  const parsedData = Object.fromEntries(
    Object.entries(data).filter(([_, value]) => value !== undefined),
  );

  await db.update(stations).set(parsedData).where(eq(stations.code, code));
};

export const deleteStationService = async (code: string) => {
  const [station] = await db
    .select()
    .from(stations)
    .where(eq(stations.code, code))
    .limit(1);

  if (!station) {
    throw new BadRequestError("Station with this Code dont exists");
  }

  await db
    .update(stations)
    .set({
      isActive: false,
    })
    .where(eq(stations.code, code));
};
