import { NextRequest, NextResponse } from "next/server";
import { calculateTripSchema } from "@/modules/pricing-engine/dto";
import { calculateTrip } from "@/modules/pricing-engine/service";

/**
 * Trip calculation API – returns only computed results and breakdown.
 * No formulas or internal config are exposed.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = calculateTripSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const outcome = await calculateTrip(parsed.data);
    if (!outcome.success) {
      return NextResponse.json(
        { error: outcome.error },
        { status: 422 }
      );
    }
    return NextResponse.json({
      distanceCost: outcome.result.distanceCost,
      timeCost: outcome.result.timeCost,
      fuelCost: outcome.result.fuelCost,
      totalFare: outcome.result.totalFare,
      currency: outcome.result.currency,
      breakdown: outcome.result.breakdown,
    });
  } catch (e) {
    console.error("POST /api/calculate-trip", e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
