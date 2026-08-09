import type { Note } from "@/db";
import { formatDate } from "@/lib/dates";

export function NoteItem({
  note,
  action,
}: {
  note: Note;
  action?: React.ReactNode;
}) {
  return (
    <li className="py-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm text-gray-800">{note.body}</p>
        {action ? <div className="shrink-0 text-xs">{action}</div> : null}
      </div>
      <p className="mt-1 text-xs text-gray-500">
        {note.page ? `p.${note.page} · ` : ""}
        {formatDate(note.createdAt)}
      </p>
    </li>
  );
}
