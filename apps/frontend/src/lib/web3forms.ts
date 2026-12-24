import type { InquiryContact } from "@portal/shared/schemas/inquiry";
import type { PropertyDetail } from "@portal/shared/types/property";

const submitUrl = "https://api.web3forms.com/submit";
const timeoutInMilliseconds = 15_000;

/**
 * Clave de Web3Forms, o null si falta. No es un secreto: Web3Forms la diseñó
 * para usarse en el navegador y solo permite enviar mensajes a su dueño.
 */
export function readWeb3FormsAccessKey(): string | null {
  return process.env.WEB3FORMS_ACCESS_KEY?.trim() || null;
}

type InquiryEmail = {
  accessKey: string;
  property: Pick<PropertyDetail, "id" | "title">;
  contact: InquiryContact;
};

/** Se llama desde el navegador: Web3Forms no admite envíos desde un servidor. */
export async function sendInquiryEmail({
  accessKey,
  property,
  contact,
}: InquiryEmail): Promise<void> {
  const response = await fetch(submitUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: accessKey,
      subject: `Consulta por ${property.title}`,
      from_name: "Portal Inmobiliario",
      // Web3Forms usa "email" como dirección de respuesta.
      ...contact,
      propertyId: property.id,
      propertyTitle: property.title,
    }),
    signal: AbortSignal.timeout(timeoutInMilliseconds),
  });
  const result: { success?: boolean } = await response
    .json()
    .catch(() => ({}));

  if (!response.ok || !result.success) {
    throw new Error(`Web3Forms respondió con el estado ${response.status}.`);
  }
}
