import { describe, expect, it } from "vitest";
import { formatPrice } from "@/lib/format-price";

const withRegularSpaces = (text: string) => text.replace(/\s/g, " ");

describe("formatPrice", () => {
  it("formatea un precio de venta en dólares", () => {
    expect(withRegularSpaces(formatPrice(385000, "USD", "SALE"))).toBe(
      "USD 385,000",
    );
  });

  it("indica que el precio de arriendo es mensual", () => {
    expect(withRegularSpaces(formatPrice(850, "USD", "RENT"))).toBe(
      "USD 850 al mes",
    );
  });
});
