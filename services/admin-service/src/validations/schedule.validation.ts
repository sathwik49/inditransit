import { z } from "zod";

export const addScheduleSchema = z.object({
  journeyDate: z.iso.datetime({
    error: "Invalid journey date",
  }),

  isCancelled: z.boolean().optional().default(false),
});

export const updateScheduleSchema = addScheduleSchema.partial();

export type AddScheduleType = z.infer<typeof addScheduleSchema>;
export type UpdateScheduleType = z.infer<typeof updateScheduleSchema>;
