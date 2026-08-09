import Link from "next/link";

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="text-sm text-gray-500 underline">
      {label}
    </Link>
  );
}
