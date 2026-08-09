export function EmptyState({
  message,
  action,
}: {
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded border border-dashed border-gray-300 px-4 py-8 text-center">
      <p className="text-sm text-gray-500">{message}</p>
      {action ? <div className="mt-3 text-sm">{action}</div> : null}
    </div>
  );
}
