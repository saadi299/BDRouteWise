import { NextRequest, NextResponse } from "next/server";
import { vehicleIdParamSchema } from "@/modules/vehicles/dto";
import { getVehicleById } from "@/modules/vehicles/service";
import { decimalToNumber } from "@/utils/serialization";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const parsed = vehicleIdParamSchema.safeParse({ id });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid vehicle id", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const vehicle = await getVehicleById(parsed.data.id);
    if (!vehicle) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }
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
    console.error("GET /api/vehicles/[id]", e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
