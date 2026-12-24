import { maximumSearchLength } from "@portal/shared/schemas/property-list-query";
import Form from "next/form";
import { InputField, SelectField } from "@/components/property/form-fields";
import { operationOptions } from "@/components/landing/operation-options";

/** Lleva al catálogo con la búsqueda en los parámetros de la URL. */
export function PropertySearchForm() {
  return (
    <Form
      action="/properties"
      role="search"
      aria-label="Buscar propiedades"
      className="grid max-w-3xl gap-4 rounded-lg border border-border bg-background p-4 sm:grid-cols-[12rem_1fr_auto] sm:items-end"
    >
      <SelectField
        label="Quiero"
        name="operation"
        defaultValue="SALE"
        options={operationOptions}
      />
      <InputField
        label="Ubicación o palabra clave"
        name="search"
        type="search"
        maxLength={maximumSearchLength}
        placeholder="Ej.: Miraflores"
      />
      <button
        type="submit"
        className="h-11 rounded-md bg-primary px-6 font-medium text-primary-foreground hover:opacity-90"
      >
        Buscar
      </button>
    </Form>
  );
}
