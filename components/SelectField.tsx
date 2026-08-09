import { FormField } from "./FormField";

export type Option = { value: string; label: string };

export function SelectField({
  label,
  field,
  options,
  defaultValue,
  hint,
}: {
  label: string;
  field: string;
  options: Option[];
  defaultValue?: string;
  hint?: string;
}) {
  return (
    <FormField label={label} htmlFor={field} hint={hint}>
      <select
        id={field}
        name={field}
        defaultValue={defaultValue}
        className="w-full rounded border border-gray-300 px-2 py-1 text-sm focus:border-gray-500 focus:outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormField>
  );
}
