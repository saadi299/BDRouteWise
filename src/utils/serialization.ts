import { Decimal } from "@prisma/client/runtime/library";

/**
 * Convert Prisma Decimal to number for JSON responses.
 * Used only in server-side response shaping; never exposes internal types.
 */
export function decimalToNumber(value: Decimal | null | undefined): number {
  if (value == null) return 0;
  return Number(value);
}
