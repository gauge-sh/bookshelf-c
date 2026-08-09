export function SubmitButton({
  label,
  variant = "primary",
}: {
  label: string;
  variant?: "primary" | "quiet";
}) {
  if (variant === "quiet") {
    return (
      <button type="submit" className="text-xs text-gray-500 underline">
        {label}
      </button>
    );
  }

  return (
    <button
      type="submit"
      className="rounded bg-gray-900 px-3 py-1.5 text-sm text-white hover:bg-gray-700"
    >
      {label}
    </button>
  );
}
