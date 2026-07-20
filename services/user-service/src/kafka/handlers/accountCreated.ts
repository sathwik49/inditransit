import { db } from "../../config/db.js";
import { users } from "../../db/schema.js";

export const accountCreatedHandler = async (payload: {
  accountId: string;
  name: string;
  email: string;
}) => {
  const user = await db.insert(users).values({
    accountId: payload.accountId,
    name: payload.name,
    email: payload.email,
  });
};
