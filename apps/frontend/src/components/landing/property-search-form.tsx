import Form from "next/form";

const controlClassName =
  "h-12 w-full rounded-md border border-border bg-background px-3 text-base";

export function PropertySearchForm() {
  return (
    <Form
      action="/properties"
      role="search"
      aria-label="Buscar propiedades"
      className="mt-8 grid max-w-3xl gap-4 rounded-lg border border-border bg-background p-4 sm:grid-cols-[10rem_1fr_auto] sm:items-end"
    >
      <div>
        <label htmlFor="operation" className="mb-1 block text-sm font-medium">
          Quiero
        </label>
        <select id="operation" name="operation" className={controlClassName}>
          <option value="SALE">Comprar</option>
          <option value="RENT">Arrendar</option>
        </select>
      </div>
      <div>
        <label htmlFor="search" className="mb-1 block text-sm font-medium">
          Ubicación o palabra clave
        </label>
        <input
          id="search"
          name="search"
          type="search"
          maxLength={100}
          placeholder="Ej.: Miraflores"
          className={controlClassName}
        />
      </div>
      <button
        type="submit"
        className="h-12 rounded-md bg-primary px-6 font-medium text-primary-foreground hover:opacity-90"
      >
        Buscar
      </button>
    </Form>
  );
}
