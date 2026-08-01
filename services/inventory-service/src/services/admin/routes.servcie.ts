import { eq, and } from "drizzle-orm";
import { db } from "../../config/db.js";
import { trains, stations, routes } from "../../db/schema.js";
import { BadRequestError } from "../../utils/error.js";
import {
  AddRouteType,
  UpdateRouteType,
} from "../../validations/routes.validation.js";

export const addRouteService = async (trainNo: string, data: AddRouteType) => {
  const [train] = await db
    .select()
    .from(trains)
    .where(eq(trains.trainNo, trainNo))
    .limit(1);

  if (!train) throw new BadRequestError("Train doesn't exist");

  const [station] = await db
    .select()
    .from(stations)
    .where(eq(stations.id, data.stationId))
    .limit(1);

  if (!station) throw new BadRequestError("Station doesn't exist");

  let aTime = data.arrivalTime ? new Date(data.arrivalTime) : null;
  let dTime = data.departureTime ? new Date(data.departureTime) : null;

  const parsedData = {
    trainId: train.id,
    stationId: station.id,
    stopNumber: data.stopNumber,
    distanceFromSource: data.distanceFromSource,
    dayNumber: data.dayNumber,
    arrivalTime: aTime,
    departureTime: dTime,
  };

  await db.insert(routes).values(parsedData);
};

export const updateRouteService = async (
  trainNo: string,
  routeId: string,
  data: UpdateRouteType,
) => {
  const [train] = await db
    .select()
    .from(trains)
    .where(eq(trains.trainNo, trainNo))
    .limit(1);

  if (!train) throw new BadRequestError("Wrong Train No.");

  const [route] = await db
    .select()
    .from(routes)
    .where(and(eq(routes.id, routeId), eq(routes.trainId, train.id)))
    .limit(1);

  if (!route) throw new BadRequestError("Route doesn't exist");

  const parsed = Object.fromEntries(
    Object.entries(data).filter(([_, v]) => v !== undefined),
  );

  await db.update(routes).set(parsed).where(eq(routes.id, routeId));
};

export const deleteRouteService = async (trainNo: string, routeId: string) => {
  const [train] = await db
    .select()
    .from(trains)
    .where(eq(trains.trainNo, trainNo))
    .limit(1);

  if (!train) throw new BadRequestError("Train doesn't exist");

  await db
    .delete(routes)
    .where(and(eq(routes.id, routeId), eq(routes.trainId, train.id)));
};
