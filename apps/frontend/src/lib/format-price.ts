import type { Currency, OperationType } from "@portal/shared/types/domain";

/** Formatea el precio; en arriendo indica que es mensual. */
export function formatPrice(
  price: number,
  currency: Currency,
  operation: OperationType,
): string {
  const amount = new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency,
    currencyDisplay: "code",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);

  return operation === "RENT" ? `${amount} al mes` : amount;
}
