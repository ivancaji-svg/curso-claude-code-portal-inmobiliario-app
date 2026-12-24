import { zodResolver } from "@hookform/resolvers/zod";
import {
  type InquiryContact,
  inquiryContactSchema,
} from "@portal/shared/schemas/inquiry";
import type { PropertyDetail } from "@portal/shared/types/property";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { sendInquiryEmail } from "@/lib/web3forms";

type ContactFormOptions = {
  accessKey: string;
  property: Pick<PropertyDetail, "id" | "title">;
};

export function useContactForm({ accessKey, property }: ContactFormOptions) {
  const [result, setResult] = useState<"sent" | "error" | null>(null);
  const defaultMessage = `Hola, me interesa “${property.title}”. Quisiera recibir más información.`;
  const { register, handleSubmit, reset, getValues, formState } =
    useForm<InquiryContact>({
      resolver: zodResolver(inquiryContactSchema),
      defaultValues: { name: "", email: "", phone: "", message: defaultMessage },
    });
  const { errors, isSubmitting } = formState;

  async function sendInquiry(contact: InquiryContact) {
    setResult(null);
    try {
      await sendInquiryEmail({ accessKey, property, contact });
      setResult("sent");
    } catch (error) {
      console.error("No se pudo enviar la consulta:", error);
      setResult("error");
    }
  }

  /** Conserva los datos de contacto para no escribirlos otra vez. */
  function startAnotherInquiry() {
    reset({ ...getValues(), message: "" });
    setResult(null);
  }

  return {
    register,
    submit: handleSubmit(sendInquiry),
    errors,
    isSubmitting,
    result,
    startAnotherInquiry,
  };
}
