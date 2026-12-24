import Link from "next/link";
import {
  type FormEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import { PropertyFilterFields } from "@/components/catalog/property-filter-fields";
import type { PropertyFilterForm } from "@/hooks/use-property-filter-form";

const toggleClassName =
  "h-11 items-center gap-2 rounded-md border border-border px-4 font-medium hover:bg-muted";

type FilterSidebarProps = {
  form: PropertyFilterForm;
  children: ReactNode;
};

/**
 * Muestra los filtros a la izquierda del contenido. Empieza abierta en
 * escritorio y cerrada en pantallas pequeñas, donde se despliega encima.
 */
export function FilterSidebar({ form, children }: FilterSidebarProps) {
  const panelId = useId();
  const smallScreenToggleRef = useRef<HTMLButtonElement>(null);
  const [isOpenOnSmallScreen, setIsOpenOnSmallScreen] = useState(false);
  const [isOpenOnDesktop, setIsOpenOnDesktop] = useState(true);
  const { activeFilterCount } = form;
  const countLabel = activeFilterCount > 0 ? ` (${activeFilterCount})` : "";

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (form.applyValues()) {
      // Deja los resultados a la vista. En escritorio no tiene efecto:
      // el panel sigue abierto y el botón, oculto, no recibe el foco.
      setIsOpenOnSmallScreen(false);
      smallScreenToggleRef.current?.focus();
    }
  }

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          ref={smallScreenToggleRef}
          type="button"
          aria-expanded={isOpenOnSmallScreen}
          aria-controls={panelId}
          className={`flex lg:hidden ${toggleClassName}`}
          onClick={() => setIsOpenOnSmallScreen((isOpen) => !isOpen)}
        >
          {isOpenOnSmallScreen ? "Ocultar filtros" : "Mostrar filtros"}
          {countLabel}
        </button>
        <button
          type="button"
          aria-expanded={isOpenOnDesktop}
          aria-controls={panelId}
          className={`hidden lg:flex ${toggleClassName}`}
          onClick={() => setIsOpenOnDesktop((isOpen) => !isOpen)}
        >
          {isOpenOnDesktop ? "Ocultar filtros" : "Mostrar filtros"}
          {countLabel}
        </button>
        {activeFilterCount > 0 || form.values.search ? (
          <Link
            href={form.clearedUrl}
            scroll={false}
            className="py-2 font-medium text-primary underline-offset-4 hover:underline"
          >
            Limpiar todo
          </Link>
        ) : null}
      </div>
      <div className="mt-6 lg:flex lg:items-start lg:gap-10">
        <aside
          id={panelId}
          aria-label="Filtros"
          className={`mb-8 w-full shrink-0 lg:mb-0 lg:w-72 ${isOpenOnSmallScreen ? "block" : "hidden"} ${isOpenOnDesktop ? "lg:block" : "lg:hidden"}`}
        >
          <form
            action="/properties"
            aria-label="Filtrar propiedades"
            className="rounded-lg bg-muted p-5"
            onSubmit={handleSubmit}
          >
            <PropertyFilterFields form={form} />
            <button
              type="submit"
              className="mt-6 h-11 w-full rounded-md bg-primary px-4 font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              Aplicar filtros
            </button>
          </form>
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </>
  );
}
