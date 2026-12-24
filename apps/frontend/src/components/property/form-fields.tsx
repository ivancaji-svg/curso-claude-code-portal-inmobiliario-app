import { type ComponentProps, type ReactNode, useId } from "react";

const controlBaseClassName =
  "w-full rounded-md border border-border bg-background px-3 text-base text-foreground transition-colors hover:border-muted-foreground aria-invalid:border-primary";
const controlClassName = `h-11 ${controlBaseClassName}`;

type FieldFrameProps = {
  controlId: string;
  errorId: string;
  label: string;
  errorMessage?: string;
  children: ReactNode;
};

function FieldFrame({
  controlId,
  errorId,
  label,
  errorMessage,
  children,
}: FieldFrameProps) {
  return (
    <div>
      <label htmlFor={controlId} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      {children}
      {errorMessage ? (
        <p id={errorId} className="mt-1.5 text-sm font-medium text-primary">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}

/** Vincula el mensaje de error con su control para los lectores de pantalla. */
function getErrorProps(errorId: string, errorMessage: string | undefined) {
  return errorMessage
    ? { "aria-invalid": true, "aria-describedby": errorId }
    : {};
}

type InputFieldProps = Omit<ComponentProps<"input">, "id" | "className"> & {
  label: string;
  errorMessage?: string;
};

// useId evita ID repetidos: Next.js puede conservar oculta la página anterior.
export function InputField({
  label,
  errorMessage,
  ...inputProps
}: InputFieldProps) {
  const inputId = useId();
  const errorId = useId();

  return (
    <FieldFrame
      controlId={inputId}
      errorId={errorId}
      label={label}
      errorMessage={errorMessage}
    >
      <input
        {...inputProps}
        {...getErrorProps(errorId, errorMessage)}
        id={inputId}
        className={controlClassName}
      />
    </FieldFrame>
  );
}

type TextAreaFieldProps = Omit<
  ComponentProps<"textarea">,
  "id" | "className"
> & { label: string; errorMessage?: string };

export function TextAreaField({
  label,
  errorMessage,
  ...textAreaProps
}: TextAreaFieldProps) {
  const textAreaId = useId();
  const errorId = useId();

  return (
    <FieldFrame
      controlId={textAreaId}
      errorId={errorId}
      label={label}
      errorMessage={errorMessage}
    >
      <textarea
        {...textAreaProps}
        {...getErrorProps(errorId, errorMessage)}
        id={textAreaId}
        className={`block py-2.5 ${controlBaseClassName}`}
      />
    </FieldFrame>
  );
}

type SelectFieldProps = Omit<
  ComponentProps<"select">,
  "id" | "className" | "children"
> & {
  label: string;
  options: readonly { value: string; label: string }[];
};

export function SelectField({
  label,
  options,
  ...selectProps
}: SelectFieldProps) {
  const selectId = useId();

  return (
    <div>
      <label htmlFor={selectId} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <select {...selectProps} id={selectId} className={controlClassName}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

type Option = { value: string; label: string };

type RadioGroupProps = {
  legend: string;
  name: string;
  options: readonly Option[];
  value: string;
  /** "inline" muestra las opciones como botones en una fila. */
  layout?: "stacked" | "inline";
  onChange: (value: string) => void;
};

export function RadioGroup({
  legend,
  name,
  options,
  value,
  layout = "stacked",
  onChange,
}: RadioGroupProps) {
  const isInline = layout === "inline";

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className={isInline ? "flex flex-wrap gap-2" : "grid"}>
        {options.map((option) => (
          <label
            key={option.value}
            className={
              isInline
                ? "relative flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-md border border-border bg-background px-2.5 text-sm transition-colors hover:border-foreground has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
                : "flex min-h-9 cursor-pointer items-center gap-3"
            }
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              className={isInline ? "sr-only" : "size-4 accent-primary"}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type CheckboxGroupProps = {
  legend: string;
  name: string;
  options: readonly Option[];
  values: readonly string[];
  onChange: (values: string[]) => void;
};

export function CheckboxGroup({
  legend,
  name,
  options,
  values,
  onChange,
}: CheckboxGroupProps) {
  function toggleOption(toggledValue: string) {
    // Conserva el orden de las opciones, sin importar el orden de selección.
    onChange(
      options
        .map((option) => option.value)
        .filter(
          (value) => values.includes(value) !== (value === toggledValue),
        ),
    );
  }

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className="flex min-h-9 cursor-pointer items-center gap-3"
        >
          <input
            type="checkbox"
            name={name}
            value={option.value}
            checked={values.includes(option.value)}
            className="size-4 accent-primary"
            onChange={() => toggleOption(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
