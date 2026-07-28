import { z } from "zod";

export const addRouteSchema = z.object({
  stationId: z.uuid({
    error: "Invalid station id",
  }),

  stopNumber: z.number().int().positive({
    error: "Stop number must be positive",
  }),

  arrivalTime: z.string().optional(),

  departureTime: z.string().optional(),

  distanceFromSource: z.number().int().nonnegative({
    error: "Distance cannot be negative",
  }),

  dayNumber: z.number().int().positive().default(1),
});

export const updateRouteSchema = addRouteSchema.partial();

export type AddRouteType = z.infer<typeof addRouteSchema>;
export type UpdateRouteType = z.infer<typeof updateRouteSchema>;
