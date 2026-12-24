import {
  defaultPropertySortOrder,
  type PropertySortOrder,
} from "@portal/shared/schemas/property-list-query";
import { useId } from "react";

const sortOptions: { value: PropertySortOrder; label: string }[] = [
  { value: "newest", label: "Más recientes" },
  { value: "price-asc", label: "Precio: menor a mayor" },
  { value: "price-desc", label: "Precio: mayor a menor" },
  { value: "area-asc", label: "Superficie: menor a mayor" },
  { value: "area-desc", label: "Superficie: mayor a menor" },
];

type SortSelectProps = {
  /** Vacío cuando la URL no indica un orden. */
  value: string;
  onChange: (value: string) => void;
};

export function SortSelect({ value, onChange }: SortSelectProps) {
  const selectId = useId();

  return (
    <div className="flex items-center gap-3">
      <label htmlFor={selectId} className="text-sm font-medium">
        Ordenar por
      </label>
      <select
        id={selectId}
        value={value || defaultPropertySortOrder}
        className="h-11 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-base text-foreground transition-colors hover:border-muted-foreground"
        onChange={(event) => {
          const sort = event.target.value;
          // El orden predeterminado no necesita figurar en la URL.
          onChange(sort === defaultPropertySortOrder ? "" : sort);
        }}
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
