import Link from "next/link";
import { routes } from "@/lib/routes";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-2xl font-semibold">Not here</h1>
      <p className="mt-2 text-sm text-gray-500">
        That page does not exist — the book may have been removed.
      </p>
      <p className="mt-6 text-sm">
        <Link href={routes.books()} className="underline">
          Back to the books
        </Link>
      </p>
    </main>
  );
}
