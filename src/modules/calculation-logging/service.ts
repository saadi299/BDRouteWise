"use server";

import { prisma } from "@/database/client";
import { Decimal } from "@prisma/client/runtime/library";

export interface LogTripCalculationInput {
  vehicleId: string;
  tripKm: number;
  pickupKm: number;
  durationMinutes: number;
  distanceCost: number;
  timeCost: number;
  fuelCost: number;
  totalFare: number;
  currency: string;
  countryCode: string | null;
  regionCode: string | null;
}

export async function logTripCalculation(input: LogTripCalculationInput) {
  return prisma.tripCalculation.create({
    data: {
      vehicleId: input.vehicleId,
      tripKm: new Decimal(input.tripKm),
      pickupKm: new Decimal(input.pickupKm),
      durationMinutes: input.durationMinutes,
      distanceCost: new Decimal(input.distanceCost),
      timeCost: new Decimal(input.timeCost),
      fuelCost: new Decimal(input.fuelCost),
      totalFare: new Decimal(input.totalFare),
      currency: input.currency,
      countryCode: input.countryCode,
      regionCode: input.regionCode,
    },
  });
}
