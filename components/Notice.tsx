/** The message a server action bounced back on the querystring. */
export function Notice({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <p className="mb-4 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
      {message}
    </p>
  );
}
