import { NextRequest, NextResponse } from "next/server";
import { createVehicleSchema } from "@/modules/vehicles/dto";
import { createVehicle, listVehicles } from "@/modules/vehicles/service";
import { decimalToNumber } from "@/utils/serialization";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createVehicleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const vehicle = await createVehicle(parsed.data);
    return NextResponse.json({
      id: vehicle.id,
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      fuelType: vehicle.fuelType,
      officialLPer100Km: vehicle.officialLPer100Km
        ? decimalToNumber(vehicle.officialLPer100Km)
        : null,
      officialKwhPer100Km: vehicle.officialKwhPer100Km
        ? decimalToNumber(vehicle.officialKwhPer100Km)
        : null,
      createdAt: vehicle.createdAt.toISOString(),
    });
  } catch (e) {
    console.error("POST /api/vehicles", e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const vehicles = await listVehicles();
    return NextResponse.json(
      vehicles.map((v) => ({
        id: v.id,
        make: v.make,
        model: v.model,
        year: v.year,
        fuelType: v.fuelType,
        officialLPer100Km: v.officialLPer100Km
          ? decimalToNumber(v.officialLPer100Km)
          : null,
        officialKwhPer100Km: v.officialKwhPer100Km
          ? decimalToNumber(v.officialKwhPer100Km)
          : null,
        createdAt: v.createdAt.toISOString(),
      }))
    );
  } catch (e) {
    console.error("GET /api/vehicles", e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
