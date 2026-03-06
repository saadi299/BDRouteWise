import { z } from "zod";

const fuelTypeEnum = z.enum(["PETROL", "DIESEL", "HYBRID", "ELECTRIC"]);

export const createVehicleSchema = z
  .object({
    make: z.string().min(1).max(100),
    model: z.string().min(1).max(100),
    year: z.number().int().min(1900).max(2100),
    fuelType: fuelTypeEnum,
    officialLPer100Km: z.number().min(0).max(100).optional().nullable(),
    officialKwhPer100Km: z.number().min(0).max(100).optional().nullable(),
  })
  .refine(
    (data) => {
      if (data.fuelType === "ELECTRIC") {
        return data.officialKwhPer100Km != null && data.officialLPer100Km == null;
      }
      return data.officialLPer100Km != null && data.officialKwhPer100Km == null;
    },
    {
      message:
        "ELECTRIC must have officialKwhPer100Km only; others must have officialLPer100Km only",
    }
  );

export const vehicleIdParamSchema = z.object({
  id: z.string().min(1),
});

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
export type VehicleIdParam = z.infer<typeof vehicleIdParamSchema>;
