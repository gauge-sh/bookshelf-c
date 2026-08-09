import Link from "next/link";
import { NAV_LINKS, routes } from "@/lib/routes";

export function SiteHeader() {
  return (
    <header className="border-b border-gray-200">
      <div className="mx-auto flex max-w-4xl flex-wrap items-baseline gap-x-6 gap-y-2 px-6 py-4">
        <Link href={routes.home()} className="text-base font-semibold">
          Bookshelf
        </Link>
        <nav className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
