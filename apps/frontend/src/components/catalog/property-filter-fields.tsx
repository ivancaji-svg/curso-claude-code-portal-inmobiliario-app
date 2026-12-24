import {
  maximumSearchLength,
  type PropertyFilterName,
} from "@portal/shared/schemas/property-list-query";
import { propertyTypes } from "@portal/shared/types/domain";
import { useId } from "react";
import {
  CheckboxGroup,
  InputField,
  RadioGroup,
  SelectField,
} from "@/components/property/form-fields";
import type { PropertyFilterForm } from "@/hooks/use-property-filter-form";
import { peruvianDepartments } from "@/lib/peruvian-departments";
import { propertyTypeLabels } from "@/lib/property-labels";

type Option = { value: string; label: string };

const operationOptions: Option[] = [
  { value: "", label: "Venta y arriendo" },
  { value: "SALE", label: "Comprar" },
  { value: "RENT", label: "Arrendar" },
];

const typeOptions: Option[] = propertyTypes.map((type) => ({
  value: type,
  label: propertyTypeLabels[type],
}));

const roomOptions: Option[] = [
  { value: "", label: "Todos" },
  ...["1", "2", "3", "4", "5"].map((count) => ({
    value: count,
    label: `${count}+`,
  })),
];

const departmentOptions: Option[] = [
  { value: "", label: "Todos" },
  ...peruvianDepartments.map((name) => ({ value: name, label: name })),
];

/** Conserva como opción un valor de la URL que no está en la lista. */
function includeCurrentValue(options: Option[], value: string, label: string) {
  return options.some((option) => option.value === value)
    ? options
    : [...options, { value, label }];
}

type PropertyFilterFieldsProps = { form: PropertyFilterForm };

/** Las opciones se aplican al elegirlas; los textos, al enviar el formulario. */
export function PropertyFilterFields({ form }: PropertyFilterFieldsProps) {
  const priceErrorId = useId();
  const { values, hasPriceError, changeValues, applyValues } = form;

  function getInputProps(name: PropertyFilterName) {
    return {
      name,
      autoComplete: "off",
      value: values[name],
      onChange: (event: { target: { value: string } }) =>
        changeValues({ [name]: event.target.value }),
    };
  }

  const numberProps = {
    type: "number",
    min: 0,
    step: "any",
    inputMode: "decimal",
  } as const;

  const priceProps = {
    ...numberProps,
    "aria-invalid": hasPriceError,
    "aria-describedby": hasPriceError ? priceErrorId : undefined,
  };

  return (
    <div className="grid gap-6">
      <RadioGroup
        legend="Quiero"
        name="operation"
        options={operationOptions}
        value={values.operation}
        onChange={(operation) => applyValues({ operation })}
      />
      <CheckboxGroup
        legend="Tipo de propiedad"
        name="type"
        options={typeOptions}
        values={values.type.split(",")}
        onChange={(types) => applyValues({ type: types.join(",") })}
      />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Precio (USD)</legend>
        <div className="grid grid-cols-2 gap-3">
          <InputField
            label="Mínimo"
            {...priceProps}
            {...getInputProps("minPrice")}
          />
          <InputField
            label="Máximo"
            {...priceProps}
            {...getInputProps("maxPrice")}
          />
        </div>
        {hasPriceError ? (
          <p id={priceErrorId} role="alert" className="mt-2 text-sm font-medium">
            El precio mínimo no puede ser mayor que el máximo.
          </p>
        ) : null}
      </fieldset>
      <RadioGroup
        legend="Dormitorios"
        name="bedrooms"
        layout="inline"
        options={includeCurrentValue(
          roomOptions,
          values.bedrooms,
          `${values.bedrooms}+`,
        )}
        value={values.bedrooms}
        onChange={(bedrooms) => applyValues({ bedrooms })}
      />
      <RadioGroup
        legend="Baños"
        name="bathrooms"
        layout="inline"
        options={includeCurrentValue(
          roomOptions,
          values.bathrooms,
          `${values.bathrooms}+`,
        )}
        value={values.bathrooms}
        onChange={(bathrooms) => applyValues({ bathrooms })}
      />
      <InputField
        label="Superficie útil mínima (m²)"
        {...numberProps}
        {...getInputProps("minUsableArea")}
      />
      <fieldset className="grid gap-3">
        <legend className="mb-2 text-sm font-medium">Ubicación</legend>
        <SelectField
          label="Departamento"
          name="department"
          options={includeCurrentValue(
            departmentOptions,
            values.department,
            values.department,
          )}
          value={values.department}
          onChange={(event) => applyValues({ department: event.target.value })}
        />
        <InputField
          label="Provincia"
          maxLength={maximumSearchLength}
          {...getInputProps("province")}
        />
        <InputField
          label="Distrito"
          maxLength={maximumSearchLength}
          {...getInputProps("district")}
        />
      </fieldset>
    </div>
  );
}
