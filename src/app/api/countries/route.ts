import { NextRequest, NextResponse } from "next/server";
import { createCountrySchema } from "@/modules/countries/dto";
import { createCountry, listCountries } from "@/modules/countries/service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createCountrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const country = await createCountry(parsed.data);
    return NextResponse.json({
      id: country.id,
      code: country.code,
      name: country.name,
      currency: country.currency,
      createdAt: country.createdAt.toISOString(),
    });
  } catch (e) {
    console.error("POST /api/countries", e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const countries = await listCountries();
    return NextResponse.json(
      countries.map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        currency: c.currency,
        regions: c.regions.map((r) => ({
          id: r.id,
          code: r.code,
          name: r.name,
        })),
        createdAt: c.createdAt.toISOString(),
      }))
    );
  } catch (e) {
    console.error("GET /api/countries", e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
