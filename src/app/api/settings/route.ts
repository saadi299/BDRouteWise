import { NextRequest, NextResponse } from "next/server";
import { updateSettingsSchema } from "@/modules/settings/dto";
import { getSettings, updateSettings, ensureDefaultSettings } from "@/modules/settings/service";
import { decimalToNumber } from "@/utils/serialization";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const country = searchParams.get("country") ?? undefined;
    let settings = await getSettings(country ?? undefined);
    if (!settings) {
      await ensureDefaultSettings();
      settings = await getSettings(country ?? undefined);
    }
    if (!settings) {
      return NextResponse.json(
        { error: "No pricing settings available" },
        { status: 404 }
      );
    }
    return NextResponse.json({
      id: settings.id,
      countryId: settings.countryId,
      enableDistancePricing: settings.enableDistancePricing,
      enableTimePricing: settings.enableTimePricing,
      enableFuelPricing: settings.enableFuelPricing,
      pricePerKm: decimalToNumber(settings.pricePerKm),
      pricePerMinute: decimalToNumber(settings.pricePerMinute),
      currency: settings.currency,
      updatedAt: settings.updatedAt.toISOString(),
    });
  } catch (e) {
    console.error("GET /api/settings", e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const input = parsed.data;
    const countryId = input.countryId ?? undefined;
    const updated = await updateSettings({
      countryId: countryId ?? null,
      enableDistancePricing: input.enableDistancePricing,
      enableTimePricing: input.enableTimePricing,
      enableFuelPricing: input.enableFuelPricing,
      pricePerKm: input.pricePerKm,
      pricePerMinute: input.pricePerMinute,
      currency: input.currency,
    });
    return NextResponse.json({
      id: updated.id,
      countryId: updated.countryId,
      enableDistancePricing: updated.enableDistancePricing,
      enableTimePricing: updated.enableTimePricing,
      enableFuelPricing: updated.enableFuelPricing,
      pricePerKm: decimalToNumber(updated.pricePerKm),
      pricePerMinute: decimalToNumber(updated.pricePerMinute),
      currency: updated.currency,
      updatedAt: updated.updatedAt.toISOString(),
    });
  } catch (e) {
    console.error("PUT /api/settings", e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
