import { percent } from "@/lib/format";

export function ProgressBar({
  value,
  label,
}: {
  value: number | null;
  label?: string;
}) {
  if (value === null) return null;

  return (
    <div className="mt-2">
      <div className="h-1.5 w-full rounded bg-gray-200">
        <div
          className="h-1.5 rounded bg-sky-600"
          style={{ width: `${Math.max(2, value)}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-gray-500">
        {label ? `${label} · ` : ""}
        {percent(value)}
      </p>
    </div>
  );
}
