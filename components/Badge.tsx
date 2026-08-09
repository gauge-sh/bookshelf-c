export function Badge({
  children,
  tone = "bg-gray-100 text-gray-700",
}: {
  children: React.ReactNode;
  tone?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${tone}`}
    >
      {children}
    </span>
  );
}
