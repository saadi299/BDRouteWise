"use server";

/**
 * BDRouteWise pricing engine – SERVER ONLY.
 * All formulas live here; never expose to client.
 */

import { prisma } from "@/database/client";
import type { CalculateTripInput } from "./dto";
import { getSettings } from "@/modules/settings/service";
import { getLatestFuelPrices } from "@/modules/fuel-prices/service";
import { logTripCalculation } from "@/modules/calculation-logging/service";
import { Decimal } from "@prisma/client/runtime/library";
import type { TripCalculationResult } from "@/types";

export async function calculateTrip(
  input: CalculateTripInput
): Promise<{ success: true; result: TripCalculationResult } | { success: false; error: string }> {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id: input.vehicleId },
  });
  if (!vehicle)
    return { success: false, error: "Vehicle not found" };

  const settings = await getSettings(input.country);
  if (!settings)
    return { success: false, error: "No pricing settings for this country" };

  const chargeableKm = input.tripKm + input.pickupKm;
  const pricePerKm = Number(settings.pricePerKm);
  const pricePerMinute = Number(settings.pricePerMinute);

  let distanceCost = 0;
  if (settings.enableDistancePricing) {
    distanceCost = chargeableKm * pricePerKm;
  }

  let timeCost = 0;
  if (settings.enableTimePricing) {
    timeCost = input.durationMinutes * pricePerMinute;
  }

  let fuelCost = 0;
  if (settings.enableFuelPricing) {
    const fuelPrices = await getLatestFuelPrices(
      input.country,
      input.region
    );
    if (!fuelPrices?.length)
      return { success: false, error: "No fuel prices for this country/region" };

    const vehicleFuelPrice = fuelPrices.find((p) => p.fuelType === vehicle.fuelType);
    if (!vehicleFuelPrice)
      return { success: false, error: `No fuel price for type ${vehicle.fuelType}` };

    const unitPrice = Number(vehicleFuelPrice.price);
    if (vehicle.fuelType === "ELECTRIC") {
      const kwhPer100 = vehicle.officialKwhPer100Km
        ? Number(vehicle.officialKwhPer100Km)
        : 0;
      fuelCost = chargeableKm * (kwhPer100 / 100) * unitPrice;
    } else {
      const lPer100 = vehicle.officialLPer100Km
        ? Number(vehicle.officialLPer100Km)
        : 0;
      fuelCost = chargeableKm * (lPer100 / 100) * unitPrice;
    }
  }

  const totalFare = distanceCost + timeCost + fuelCost;

  const result: TripCalculationResult = {
    distanceCost: Math.round(distanceCost * 100) / 100,
    timeCost: Math.round(timeCost * 100) / 100,
    fuelCost: Math.round(fuelCost * 100) / 100,
    totalFare: Math.round(totalFare * 100) / 100,
    currency: settings.currency,
    breakdown: {
      distanceCost: Math.round(distanceCost * 100) / 100,
      timeCost: Math.round(timeCost * 100) / 100,
      fuelCost: Math.round(fuelCost * 100) / 100,
      componentsEnabled: {
        distance: settings.enableDistancePricing,
        time: settings.enableTimePricing,
        fuel: settings.enableFuelPricing,
      },
    },
  };

  await logTripCalculation({
    vehicleId: input.vehicleId,
    tripKm: input.tripKm,
    pickupKm: input.pickupKm,
    durationMinutes: input.durationMinutes,
    distanceCost: result.distanceCost,
    timeCost: result.timeCost,
    fuelCost: result.fuelCost,
    totalFare: result.totalFare,
    currency: result.currency,
    countryCode: input.country,
    regionCode: input.region ?? null,
  });

  return { success: true, result };
}
