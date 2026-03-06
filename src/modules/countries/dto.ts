import { z } from "zod";

export const createCountrySchema = z.object({
  code: z.string().length(2).toUpperCase(),
  name: z.string().min(1).max(100),
  currency: z.string().length(3).toUpperCase(),
});

export const createRegionSchema = z.object({
  countryId: z.string().min(1),
  code: z.string().min(1).max(50),
  name: z.string().min(1).max(100),
});

export const countryCodeParamSchema = z.object({
  code: z.string().min(1),
});

export type CreateCountryInput = z.infer<typeof createCountrySchema>;
export type CreateRegionInput = z.infer<typeof createRegionSchema>;
