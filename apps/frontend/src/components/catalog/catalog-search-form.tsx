import { maximumSearchLength } from "@portal/shared/schemas/property-list-query";
import { InputField } from "@/components/property/form-fields";
import type { PropertyFilterForm } from "@/hooks/use-property-filter-form";

type CatalogSearchFormProps = { form: PropertyFilterForm };

export function CatalogSearchForm({ form }: CatalogSearchFormProps) {
  return (
    <form
      action="/properties"
      role="search"
      aria-label="Buscar propiedades"
      className="grid grid-cols-[1fr_auto] items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        form.applyValues();
      }}
    >
      <InputField
        label="Ubicación o palabra clave"
        name="search"
        type="search"
        maxLength={maximumSearchLength}
        autoComplete="off"
        placeholder="Ej.: Miraflores…"
        value={form.values.search}
        onChange={(event) => form.changeValues({ search: event.target.value })}
      />
      <button
        type="submit"
        className="h-11 rounded-md bg-primary px-6 font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
      >
        Buscar
      </button>
    </form>
  );
}
