import { FormField } from "./FormField";

const INPUT_CLASSES =
  "w-full rounded border border-gray-300 px-2 py-1 text-sm focus:border-gray-500 focus:outline-none";

export function TextField({
  label,
  field,
  defaultValue,
  placeholder,
  type = "text",
  required = false,
  hint,
  min,
  max,
}: {
  label: string;
  field: string;
  defaultValue?: string | number | null;
  placeholder?: string;
  type?: "text" | "number" | "date";
  required?: boolean;
  hint?: string;
  min?: number;
  max?: number;
}) {
  return (
    <FormField label={label} htmlFor={field} hint={hint}>
      <input
        id={field}
        name={field}
        type={type}
        required={required}
        placeholder={placeholder}
        defaultValue={defaultValue ?? undefined}
        min={min}
        max={max}
        className={INPUT_CLASSES}
      />
    </FormField>
  );
}
