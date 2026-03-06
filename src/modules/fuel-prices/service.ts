"use server";

import { prisma } from "@/database/client";
import type { CreateFuelPriceInput } from "./dto";
import { Decimal } from "@prisma/client/runtime/library";

export async function createFuelPrice(input: CreateFuelPriceInput) {
  return prisma.fuelPrice.create({
    data: {
      countryId: input.countryId,
      regionId: input.regionId ?? null,
      fuelType: input.fuelType,
      price: new Decimal(input.price),
    },
  });
}

/**
 * Get latest fuel prices for a country (and optionally region).
 * Returns most recent price per fuel type; region-specific if region given.
 */
export async function getLatestFuelPrices(countryCode: string, regionCode?: string) {
  const country = await prisma.country.findUnique({
    where: { code: countryCode.toUpperCase() },
  });
  if (!country) return null;

  let regionId: string | null = null;
  if (regionCode) {
    const region = await prisma.region.findUnique({
      where: { countryId_code: { countryId: country.id, code: regionCode } },
    });
    regionId = region?.id ?? null;
  }

  const prices = await prisma.fuelPrice.findMany({
    where: {
      countryId: country.id,
      ...(regionId ? { regionId } : { regionId: null }),
    },
    orderBy: { timestamp: "desc" },
    take: 20,
  });

  const byFuelType = new Map<string, (typeof prices)[0]>();
  for (const p of prices) {
    if (!byFuelType.has(p.fuelType)) byFuelType.set(p.fuelType, p);
  }
  return Array.from(byFuelType.values());
}
