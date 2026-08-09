import Link from "next/link";
import type { SessionWithBook } from "@/db";
import { EmptyState } from "./EmptyState";
import { formatDate } from "@/lib/dates";
import { formatMinutes } from "@/lib/format";
import { pagesInSession } from "@/lib/progress";
import { routes } from "@/lib/routes";

export function SessionTable({
  sessions,
  renderAction,
}: {
  sessions: SessionWithBook[];
  renderAction?: (session: SessionWithBook) => React.ReactNode;
}) {
  if (sessions.length === 0) {
    return <EmptyState message="Nothing logged yet." />;
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-gray-200 text-left text-xs text-gray-500">
          <th className="py-2 font-normal">Date</th>
          <th className="py-2 font-normal">Book</th>
          <th className="py-2 font-normal">Pages</th>
          <th className="py-2 font-normal">Time</th>
          {renderAction ? <th className="py-2 font-normal" /> : null}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {sessions.map((session) => (
          <tr key={session.id}>
            <td className="py-2 whitespace-nowrap text-gray-500">
              {formatDate(session.readOn)}
            </td>
            <td className="py-2">
              <Link href={routes.book(session.bookSlug)} className="hover:underline">
                {session.bookTitle}
              </Link>
            </td>
            <td className="py-2 whitespace-nowrap text-gray-600">
              {pagesInSession(session)}{" "}
              <span className="text-xs text-gray-400">
                ({session.startPage}–{session.endPage})
              </span>
            </td>
            <td className="py-2 whitespace-nowrap text-gray-600">
              {formatMinutes(session.minutes)}
            </td>
            {renderAction ? (
              <td className="py-2 text-right">{renderAction(session)}</td>
            ) : null}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
