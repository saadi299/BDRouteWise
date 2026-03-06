import { NextRequest, NextResponse } from "next/server";
import { getLatestFuelPrices } from "@/modules/fuel-prices/service";
import { decimalToNumber } from "@/utils/serialization";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const country = searchParams.get("country") ?? "";
    const region = searchParams.get("region") ?? undefined;
    if (!country) {
      return NextResponse.json(
        { error: "Query parameter 'country' is required" },
        { status: 400 }
      );
    }
    const prices = await getLatestFuelPrices(country, region);
    if (!prices) {
      return NextResponse.json(
        { error: "Country not found or no fuel prices" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      prices.map((p) => ({
        fuelType: p.fuelType,
        price: decimalToNumber(p.price),
        timestamp: p.timestamp.toISOString(),
      }))
    );
  } catch (e) {
    console.error("GET /api/fuel-prices/latest", e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
