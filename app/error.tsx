"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-2xl font-semibold">Something broke</h1>
      <p className="mt-2 text-sm text-gray-500">
        {error.message || "The page could not be rendered."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
      >
        Try again
      </button>
    </main>
  );
}
