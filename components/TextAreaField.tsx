import { FormField } from "./FormField";

export function TextAreaField({
  label,
  field,
  defaultValue,
  placeholder,
  rows = 3,
  hint,
}: {
  label: string;
  field: string;
  defaultValue?: string | null;
  placeholder?: string;
  rows?: number;
  hint?: string;
}) {
  return (
    <FormField label={label} htmlFor={field} hint={hint}>
      <textarea
        id={field}
        name={field}
        rows={rows}
        placeholder={placeholder}
        defaultValue={defaultValue ?? undefined}
        className="w-full rounded border border-gray-300 px-2 py-1 text-sm focus:border-gray-500 focus:outline-none"
      />
    </FormField>
  );
}
