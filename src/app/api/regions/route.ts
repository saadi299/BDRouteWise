import { NextRequest, NextResponse } from "next/server";
import { createRegionSchema } from "@/modules/countries/dto";
import { createRegion } from "@/modules/countries/service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createRegionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const region = await createRegion(parsed.data);
    return NextResponse.json({
      id: region.id,
      countryId: region.countryId,
      code: region.code,
      name: region.name,
      createdAt: region.createdAt.toISOString(),
    });
  } catch (e) {
    console.error("POST /api/regions", e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
