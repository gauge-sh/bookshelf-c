import Link from "next/link";
import { routes } from "@/lib/routes";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-gray-200">
      <div className="mx-auto flex max-w-4xl items-baseline justify-between px-6 py-6 text-xs text-gray-500">
        <p>One shelf, one machine, one reader.</p>
        <Link href={routes.stats()} className="hover:underline">
          Reading stats
        </Link>
      </div>
    </footer>
  );
}
