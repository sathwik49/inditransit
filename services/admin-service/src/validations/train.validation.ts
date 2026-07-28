import { z } from "zod";
import { dayOfWeekEnum } from "../db/schema.js";

export const addTrainSchema = z.object({
  trainNo: z
    .string()
    .min(1, { error: "Train number is required" })
    .max(10, { error: "Train number too long" }),

  trainName: z
    .string()
    .min(2, { error: "Train name is required" })
    .max(100, { error: "Train name too long" }),

  type: z.string().min(1, { error: "Train type is required" }),

  isActive: z.boolean().optional().default(true),

  runningDays: z
    .array(z.enum(dayOfWeekEnum.enumValues))
    .min(1, { error: "At least one running day is required" })
    .refine((days) => new Set(days).size === days.length, {
      error: "Duplicate running days are not allowed",
    }),
});

export const updateTrainSchema = z.object({
  trainName: z
    .string()
    .min(2, { error: "Train name is required" })
    .max(100, { error: "Train name too long" })
    .optional(),

  type: z.string().min(1, { error: "Train type is required" }).optional(),

  isActive: z.boolean().optional().default(true),

  runningDays: z
    .array(z.enum(dayOfWeekEnum.enumValues))
    .min(1, { error: "At least one running day is required" })
    .refine((days) => new Set(days).size === days.length, {
      error: "Duplicate running days are not allowed",
    })
    .optional(),
});

export type AddTrainType = z.infer<typeof addTrainSchema>;
export type UpdateTrainType = z.infer<typeof updateTrainSchema>;
