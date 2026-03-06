import { NextRequest, NextResponse } from "next/server";
import { createFuelPriceSchema } from "@/modules/fuel-prices/dto";
import { createFuelPrice } from "@/modules/fuel-prices/service";
import { decimalToNumber } from "@/utils/serialization";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createFuelPriceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const fuelPrice = await createFuelPrice(parsed.data);
    return NextResponse.json({
      id: fuelPrice.id,
      countryId: fuelPrice.countryId,
      regionId: fuelPrice.regionId,
      fuelType: fuelPrice.fuelType,
      price: decimalToNumber(fuelPrice.price),
      timestamp: fuelPrice.timestamp.toISOString(),
    });
  } catch (e) {
    console.error("POST /api/fuel-prices", e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
