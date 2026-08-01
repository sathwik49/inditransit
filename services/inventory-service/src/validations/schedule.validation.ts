import { z } from "zod";

export const addScheduleSchema = z.object({
  journeyDate: z.iso.datetime({
    error: "Invalid journey date",
  }),
  endDate: z.iso
    .datetime({
      error: "Invalid End date",
    })
    .optional(),
  isCancelled: z.boolean().optional().default(false),
});

export const updateScheduleSchema = addScheduleSchema.partial();

export type AddScheduleType = z.infer<typeof addScheduleSchema>;
export type UpdateScheduleType = z.infer<typeof updateScheduleSchema>;

export const seatAvailabilityCheckSchema = z
  .object({
    fromStopNumber: z.number().min(1, { error: "From Stop Required" }),
    toStopNumber: z.number().min(1, { error: "To Stop Required" }),
  })
  .refine(
    (data) => {
      data.fromStopNumber < data.toStopNumber;
    },
    {
      error: "From Stop No must be less than To Stop No",
    },
  );

export type SeatAvailabilityCheckType = z.infer<
  typeof seatAvailabilityCheckSchema
>;
