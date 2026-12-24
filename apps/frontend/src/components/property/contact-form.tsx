"use client";

import type { PropertyDetail } from "@portal/shared/types/property";
import { InputField, TextAreaField } from "@/components/property/form-fields";
import { useContactForm } from "@/hooks/use-contact-form";

type ContactFormProps = {
  accessKey: string;
  property: Pick<PropertyDetail, "id" | "title">;
};

export function ContactForm({ accessKey, property }: ContactFormProps) {
  const { register, submit, errors, isSubmitting, result, startAnotherInquiry } =
    useContactForm({ accessKey, property });

  if (result === "sent") {
    return (
      <div
        // El formulario desaparece: el foco pasa a la confirmación.
        ref={(element) => element?.focus()}
        role="status"
        tabIndex={-1}
        className="mt-6 rounded-lg bg-muted p-6"
      >
        <p className="font-display text-2xl">Recibimos tu consulta</p>
        <p className="mt-2">
          Te responderemos al email que nos dejaste. ¡Gracias por tu interés!
        </p>
        <button
          type="button"
          className="mt-5 rounded-md border border-border bg-background px-5 py-2.5 font-medium transition-colors hover:border-foreground"
          onClick={startAnotherInquiry}
        >
          Enviar otra consulta
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      aria-label="Solicitar información"
      aria-busy={isSubmitting}
      className="mt-6 grid gap-5 sm:grid-cols-2"
      onSubmit={submit}
    >
      <div className="sm:col-span-2">
        <InputField
          {...register("name")}
          label="Nombre"
          autoComplete="name"
          required
          errorMessage={errors.name?.message}
        />
      </div>
      <InputField
        {...register("email")}
        label="Email"
        type="email"
        autoComplete="email"
        spellCheck={false}
        required
        errorMessage={errors.email?.message}
      />
      <InputField
        {...register("phone")}
        label="Teléfono (opcional)"
        type="tel"
        autoComplete="tel"
        errorMessage={errors.phone?.message}
      />
      <div className="sm:col-span-2">
        <TextAreaField
          {...register("message")}
          label="Mensaje"
          rows={5}
          required
          errorMessage={errors.message?.message}
        />
      </div>
      <div className="sm:col-span-2">
        {result === "error" ? (
          <p role="alert" className="mb-4 font-medium text-primary">
            No pudimos enviar tu consulta. Conservamos lo que escribiste:
            intenta nuevamente en unos minutos.
          </p>
        ) : null}
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-md bg-primary px-8 font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70 sm:w-auto"
        >
          {isSubmitting ? "Enviando…" : "Enviar consulta"}
        </button>
        <p className="mt-3 text-sm text-muted-foreground">
          Usaremos tus datos solo para responderte. El envío se realiza mediante
          Web3Forms.
        </p>
      </div>
    </form>
  );
}
