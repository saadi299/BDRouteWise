"use server";

import { prisma } from "@/database/client";
import type { CreateVehicleInput } from "./dto";
import { Decimal } from "@prisma/client/runtime/library";

export async function createVehicle(input: CreateVehicleInput) {
  return prisma.vehicle.create({
    data: {
      make: input.make,
      model: input.model,
      year: input.year,
      fuelType: input.fuelType,
      officialLPer100Km:
        input.officialLPer100Km != null
          ? new Decimal(input.officialLPer100Km)
          : null,
      officialKwhPer100Km:
        input.officialKwhPer100Km != null
          ? new Decimal(input.officialKwhPer100Km)
          : null,
    },
  });
}

export async function listVehicles() {
  return prisma.vehicle.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getVehicleById(id: string) {
  return prisma.vehicle.findUnique({
    where: { id },
  });
}
