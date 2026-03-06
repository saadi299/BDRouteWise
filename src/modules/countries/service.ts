"use server";

import { prisma } from "@/database/client";
import type { CreateCountryInput, CreateRegionInput } from "./dto";

export async function createCountry(input: CreateCountryInput) {
  return prisma.country.create({
    data: {
      code: input.code,
      name: input.name,
      currency: input.currency,
    },
  });
}

export async function listCountries() {
  return prisma.country.findMany({
    orderBy: { code: "asc" },
    include: { regions: true },
  });
}

export async function getCountryByCode(code: string) {
  return prisma.country.findUnique({
    where: { code: code.toUpperCase() },
    include: { regions: true },
  });
}

export async function createRegion(input: CreateRegionInput) {
  return prisma.region.create({
    data: {
      countryId: input.countryId,
      code: input.code,
      name: input.name,
    },
  });
}
