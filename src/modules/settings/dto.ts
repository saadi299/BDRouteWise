import { z } from "zod";

export const updateSettingsSchema = z.object({
  countryId: z.string().optional().nullable(),
  enableDistancePricing: z.boolean().optional(),
  enableTimePricing: z.boolean().optional(),
  enableFuelPricing: z.boolean().optional(),
  pricePerKm: z.number().min(0).optional(),
  pricePerMinute: z.number().min(0).optional(),
  currency: z.string().length(3).toUpperCase().optional(),
});

export const getSettingsSchema = z.object({
  country: z.string().optional(),
});

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
export type GetSettingsInput = z.infer<typeof getSettingsSchema>;
