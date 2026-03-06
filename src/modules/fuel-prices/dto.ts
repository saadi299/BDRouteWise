import { z } from "zod";

const fuelTypeEnum = z.enum(["PETROL", "DIESEL", "HYBRID", "ELECTRIC"]);

export const createFuelPriceSchema = z.object({
  countryId: z.string().min(1),
  regionId: z.string().optional().nullable(),
  fuelType: fuelTypeEnum,
  price: z.number().min(0),
});

export const getLatestFuelPricesSchema = z.object({
  country: z.string().min(1),
  region: z.string().optional(),
});

export type CreateFuelPriceInput = z.infer<typeof createFuelPriceSchema>;
export type GetLatestFuelPricesInput = z.infer<typeof getLatestFuelPricesSchema>;
