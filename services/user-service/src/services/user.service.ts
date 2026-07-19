import { eq } from "drizzle-orm";
import { db } from "../config/db.js";
import { passengers, preferences, users } from "../db/schema.js";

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
