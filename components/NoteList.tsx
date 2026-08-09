import type { Note } from "@/db";
import { EmptyState } from "./EmptyState";
import { NoteItem } from "./NoteItem";

export function NoteList({
  notes,
  renderAction,
}: {
  notes: Note[];
  renderAction?: (note: Note) => React.ReactNode;
}) {
  if (notes.length === 0) return <EmptyState message="No notes yet." />;

  return (
    <ul className="divide-y divide-gray-200">
      {notes.map((note) => (
        <NoteItem key={note.id} note={note} action={renderAction?.(note)} />
      ))}
    </ul>
  );
}
