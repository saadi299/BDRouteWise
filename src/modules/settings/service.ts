"use server";

import { prisma } from "@/database/client";
import type { UpdateSettingsInput } from "./dto";
import { Decimal } from "@prisma/client/runtime/library";

/**
 * Get pricing settings for a country, or global (countryId null) if no country given.
 */
export async function getSettings(countryCode?: string) {
  if (countryCode) {
    const country = await prisma.country.findUnique({
      where: { code: countryCode.toUpperCase() },
    });
    if (country) {
      const byCountry = await prisma.pricingSetting.findUnique({
        where: { countryId: country.id },
      });
      if (byCountry) return byCountry;
    }
  }
  return prisma.pricingSetting.findFirst({
    where: { countryId: null },
  });
}

/**
 * Ensure at least one settings row exists (global default).
 */
export async function ensureDefaultSettings() {
  const existing = await prisma.pricingSetting.findFirst({
    where: { countryId: null },
  });
  if (existing) return existing;
  return prisma.pricingSetting.create({
    data: {
      countryId: null as unknown as undefined,
      enableDistancePricing: true,
      enableTimePricing: true,
      enableFuelPricing: false,
      pricePerKm: new Decimal(0),
      pricePerMinute: new Decimal(0),
      currency: "USD",
    },
  });
}

export async function updateSettings(input: UpdateSettingsInput) {
  const countryId = input.countryId ?? undefined;
  let row = await prisma.pricingSetting.findFirst({
    where: { countryId: countryId ?? null },
  });
  if (!row) {
    row = await prisma.pricingSetting.create({
      data: {
        countryId: countryId ?? null,
        enableDistancePricing: true,
        enableTimePricing: true,
        enableFuelPricing: false,
        pricePerKm: new Decimal(0),
        pricePerMinute: new Decimal(0),
        currency: input.currency ?? "USD",
      },
    });
  }

  const updates: Parameters<typeof prisma.pricingSetting.update>[0]["data"] = {};
  if (input.enableDistancePricing !== undefined)
    updates.enableDistancePricing = input.enableDistancePricing;
  if (input.enableTimePricing !== undefined)
    updates.enableTimePricing = input.enableTimePricing;
  if (input.enableFuelPricing !== undefined)
    updates.enableFuelPricing = input.enableFuelPricing;
  if (input.pricePerKm !== undefined)
    updates.pricePerKm = new Decimal(input.pricePerKm);
  if (input.pricePerMinute !== undefined)
    updates.pricePerMinute = new Decimal(input.pricePerMinute);
  if (input.currency !== undefined) updates.currency = input.currency;

  return prisma.pricingSetting.update({
    where: { id: row.id },
    data: updates,
  });
}
