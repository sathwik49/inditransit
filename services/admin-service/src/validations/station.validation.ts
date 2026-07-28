import { z } from "zod";

export const addStationSchema = z.object({
  code: z
    .string()
    .min(2, { error: "Station code required" })
    .max(10, { error: "Station code too long" })
    .toUpperCase(),

  name: z.string().min(2, { error: "Station name required" }),
  city: z.string().min(2, { error: "City required" }),
  state: z.string().min(2, { error: "State required" }),
});

export const updateStationSchema = z.object({
  name: z.string().min(2, { error: "Station name required" }).optional(),
  city: z.string().min(2, { error: "City required" }).optional(),
  state: z.string().min(2, { error: "State required" }).optional(),
});

export type AddStationType = z.infer<typeof addStationSchema>;
export type UpdateStationType = z.infer<typeof updateStationSchema>;
