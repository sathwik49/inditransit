import { z } from "zod";

export const emailSchema = z.email({ error: "Invalid email address" });
export const nameSchema = z.string().min(1, { error: "Name is Required" });
export const genderSchema = z.enum(["MALE", "FEMALE"]);
export const berthSchema = z.enum([
  "LOWER",
  "MIDDLE",
  "UPPER",
  "SIDE LOWER",
  "SIDE UPPER",
]);
export const ageSchema = z
  .number()
  .min(1, { error: "Age must in greater than 1" })
  .max(200, { error: "Invalid age" });

export const createUserProfileSchema = z.object({
  name: nameSchema.optional(),
  age: ageSchema,
  gender: genderSchema,
  mobile: z.string().length(10, { error: "Invalid Mobile Number" }),
  berth: berthSchema.optional(),
  coach: z.string().optional(),
});

export const passengerSchema = z.object({
  name: nameSchema,
  age: ageSchema,
  gender: genderSchema,
  berth: berthSchema.optional(),
  coach: z.string().optional(),
});

export const createPassengerSchema = z.object({
  passengers: z.array(passengerSchema),
});

export const updatePassengerSchema = passengerSchema.partial();

export const updateUserProfileSchema = createUserProfileSchema.partial();

export type CreateUserProfileType = z.infer<typeof createUserProfileSchema>;
export type CreatePassengerType = z.infer<typeof createPassengerSchema>;
export type UpdateUserProfileType = z.infer<typeof updateUserProfileSchema>;
export type UpdatePassengerType = z.infer<typeof updatePassengerSchema>;
