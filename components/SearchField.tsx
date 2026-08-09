export function SearchField({
  defaultValue,
  action = "/search",
  placeholder = "Search titles, authors and notes",
}: {
  defaultValue?: string;
  action?: string;
  placeholder?: string;
}) {
  return (
    <form action={action} className="flex gap-2">
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full rounded border border-gray-300 px-2 py-1 text-sm focus:border-gray-500 focus:outline-none"
      />
      <button
        type="submit"
        className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
      >
        Search
      </button>
    </form>
  );
}
