import { z } from "zod";
import { coachTypeEnum, berthEnum } from "../db/schema.js";

export const addCoachSchema = z.object({
  coachNo: z.string().min(1, {
    error: "Coach number required",
  }),

  coachType: z.enum(coachTypeEnum.enumValues, {
    error: "Invalid coach type",
  }),

  seatCount: z.number().int().positive({
    error: "Seat count must be positive",
  }),
});

export const updateCoachSchema = addCoachSchema.partial();

export const addSeatLayoutSchema = z.object({
  seatNo: z.number().int().positive({
    error: "Invalid seat number",
  }),

  berth: z.enum(berthEnum.enumValues, {
    error: "Invalid berth type",
  }),
});

export const updateSeatLayoutSchema = addSeatLayoutSchema.partial();

export type AddCoachType = z.infer<typeof addCoachSchema>;
export type UpdateCoachType = z.infer<typeof updateCoachSchema>;
export type AddSeatLayoutType = z.infer<typeof addSeatLayoutSchema>;
export type UpdateSeatLayoutType = z.infer<typeof updateSeatLayoutSchema>;
