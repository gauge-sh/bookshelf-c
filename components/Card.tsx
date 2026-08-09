export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded border border-gray-200 p-4 ${className}`.trim()}>
      {children}
    </div>
  );
}
