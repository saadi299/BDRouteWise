/**
 * Shared types for BDRouteWise.
 * API response/request shapes should align with Zod schemas in modules.
 */

export type FuelType = "PETROL" | "DIESEL" | "HYBRID" | "ELECTRIC";

export interface TripCalculationResult {
  distanceCost: number;
  timeCost: number;
  fuelCost: number;
  totalFare: number;
  currency: string;
  breakdown: {
    distanceCost: number;
    timeCost: number;
    fuelCost: number;
    componentsEnabled: {
      distance: boolean;
      time: boolean;
      fuel: boolean;
    };
  };
}
