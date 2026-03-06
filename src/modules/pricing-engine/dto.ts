import { z } from "zod";

export const calculateTripSchema = z.object({
  vehicleId: z.string().min(1),
  tripKm: z.number().min(0),
  pickupKm: z.number().min(0),
  durationMinutes: z.number().int().min(0),
  region: z.string().optional(),
  country: z.string().min(1),
});

export type CalculateTripInput = z.infer<typeof calculateTripSchema>;
