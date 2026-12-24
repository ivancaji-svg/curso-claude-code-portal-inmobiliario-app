import { z } from "zod";

function requiredText(requiredMessage: string, maximumLength: number) {
  return z
    .string()
    .trim()
    .min(1, requiredMessage)
    .max(maximumLength, `Usa como máximo ${maximumLength} caracteres.`);
}

/** Datos que escribe quien consulta por una propiedad. */
export const inquiryContactSchema = z.object({
  name: requiredText("Escribe tu nombre.", 100),
  email: requiredText("Escribe tu email.", 254).pipe(
    z.email("Escribe un email válido, como nombre@correo.com."),
  ),
  // Opcional: se puede responder por email.
  phone: z
    .string()
    .trim()
    .regex(
      /^$|^\+?(?:[\s().-]*\d){6,15}$/,
      "Escribe un teléfono válido, como 987 654 321.",
    )
    .max(30, "Usa como máximo 30 caracteres."),
  message: requiredText("Escribe tu mensaje.", 2000),
});

export type InquiryContact = z.output<typeof inquiryContactSchema>;
