import { eq } from "drizzle-orm";
import { db } from "../config/db.js";
import { passengers, preferences, users } from "../db/schema.js";
import {
  CreatePassengerType,
  CreateUserProfileType,
  UpdatePassengerType,
  UpdateUserProfileType,
} from "../validations/user.validation.js";
import { BadRequestError } from "../utils/error.js";

export const getUserProfileService = async (userId: string) => {
  const rows = await db
    .select({
      userId: users.id,
      accountId: users.accountId,
      email: users.email,
      name: users.name,
      age: users.age,
      mobile: users.mobile,
      gender: users.gender,

      passengerId: passengers.id,
      passengerName: passengers.name,
      passengerAge: passengers.age,
      passengerGender: passengers.gender,

      prefUserId: preferences.userId,
      prefPassengerId: preferences.passengerId,
      berth: preferences.berth,
      coach: preferences.coach,
    })
    .from(users)
    .leftJoin(passengers, eq(users.id, passengers.userId))
    .leftJoin(preferences, eq(passengers.id, preferences.passengerId))
    .where(eq(users.id, userId));

  if (rows.length === 0) return null;

  const firstRow = rows[0];
  const user = {
    id: firstRow.userId,
    accountId: firstRow.accountId,
    email: firstRow.email,
    name: firstRow.name,
    age: firstRow.age,
    mobile: firstRow.mobile,
    gender: firstRow.gender,
  };

  const userPreference = rows.find((r) => r.prefUserId === userId);
  const preference = userPreference
    ? { berth: userPreference.berth, coach: userPreference.coach }
    : null;

  const passengerList = rows
    .filter((row) => row.passengerId !== null)
    .map((row) => ({
      id: row.passengerId,
      name: row.passengerName,
      age: row.passengerAge,
      gender: row.passengerGender,
      preference:
        row.prefPassengerId === row.passengerId
          ? {
              berth: row.berth,
              coach: row.coach,
            }
          : null,
    }));

  return {
    user,
    preference,
    passengers: passengerList,
  };
};

export const createUserProfileService = async (
  data: CreateUserProfileType,
  userId: string,
) => {
  const [isOnboarded] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (isOnboarded.onBoardingStatus === "COMPLETED") {
    return { status: "ALREADY_COMPLETED" };
  }

  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({
        age: data.age.toString(),
        gender: data.gender,
        mobile: data.mobile,
        onBoardingStatus: "COMPLETED",
      })
      .where(eq(users.id, userId));

    await tx.insert(preferences).values({
      userId: userId,
      berth: data.berth,
      coach: data.coach,
    });
  });
  return { status: "COMPLETED" };
};

export const updateUserProfileService = async (
  data: UpdateUserProfileType,
  userId: string,
) => {
  await db.transaction(async (tx) => {
    const userUpdate = Object.fromEntries(
      Object.entries({
        age: data.age?.toString(),
        gender: data.gender,
        mobile: data.mobile,
        name: data.name,
      }).filter(([, value]) => value !== undefined),
    );

    const preferenceUpdate = Object.fromEntries(
      Object.entries({
        berth: data.berth,
        coach: data.coach,
      }).filter(([, value]) => value !== undefined),
    );

    if (Object.keys(userUpdate).length > 0) {
      await tx.update(users).set(userUpdate).where(eq(users.id, userId));
    }

    if (Object.keys(preferenceUpdate).length > 0) {
      await tx
        .update(preferences)
        .set(preferenceUpdate)
        .where(eq(preferences.userId, userId));
    }
  });
};

export const addUserPassengersService = async (
  data: CreatePassengerType,
  userId: string,
) => {
  const passengersData = data.passengers;

  passengersData.map(async (passenger) => {
    await db.transaction(async (tx) => {
      let [p] = await tx
        .insert(passengers)
        .values({
          age: passenger.age.toString(),
          gender: passenger.gender,
          name: passenger.name,
          userId: userId,
        })
        .returning();
      await tx.insert(preferences).values({
        passengerId: p.id,
        berth: passenger.berth,
        coach: passenger.coach,
      });
    });
  });
};

export const updatePassengerDetailsService = async (
  passengerId: string,
  data: UpdatePassengerType,
) => {
  const [passenger] = await db
    .select()
    .from(passengers)
    .where(eq(passengers.id, passengerId))
    .limit(1);

  if (!passenger) {
    throw new BadRequestError("Passenger Not Found");
  }

  await db.transaction(async (tx) => {
    const passengerPayload = {
      name: data.name,
      age: data.age !== undefined ? data.age.toString() : undefined,
      gender: data.gender,
    };

    const filteredPassengerData = Object.fromEntries(
      Object.entries(passengerPayload).filter(([_, v]) => v !== undefined),
    );

    let currentPassengerId = passengerId;

    if (Object.keys(filteredPassengerData).length > 0) {
      const [updatedPassenger] = await tx
        .update(passengers)
        .set(filteredPassengerData)
        .where(eq(passengers.id, passengerId))
        .returning();

      if (updatedPassenger) {
        currentPassengerId = updatedPassenger.id;
      }
    }

    const preferencePayload = {
      berth: data.berth,
      coach: data.coach,
    };

    const filteredPreferenceData = Object.fromEntries(
      Object.entries(preferencePayload).filter(([_, v]) => v !== undefined),
    );

    if (Object.keys(filteredPreferenceData).length > 0) {
      await tx
        .update(preferences)
        .set(filteredPreferenceData)
        .where(eq(preferences.passengerId, currentPassengerId));
    }
  });
};

export const deleteMultiplePassengersService = async (
  passengerIds: string[],
) => {};

export const deletePassengerService = async (passengerId: string) => {
  const [passenger] = await db
    .select()
    .from(passengers)
    .where(eq(passengers.id, passengerId))
    .limit(1);

  if (!passenger) {
    throw new BadRequestError("Passenger Not Found");
  }

  await db.delete(passengers).where(eq(passengers.id, passengerId));
};
