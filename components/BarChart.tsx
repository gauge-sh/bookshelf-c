import { toBarHeights } from "@/lib/stats";

export type Bar = { label: string; value: number };

/**
 * A chart library would be four hundred kilobytes to draw twelve rectangles.
 */
export function BarChart({
  bars,
  unit = "",
}: {
  bars: Bar[];
  unit?: string;
}) {
  if (bars.length === 0) return null;

  const heights = toBarHeights(bars.map((bar) => bar.value));

  return (
    <div className="flex items-end gap-1.5 overflow-x-auto">
      {bars.map((bar, index) => (
        <div key={bar.label} className="flex min-w-8 flex-1 flex-col items-center gap-1">
          <span className="text-[10px] text-gray-400">{bar.value || ""}</span>
          <div
            className="w-full rounded-t bg-sky-500/70"
            style={{ height: `${Math.max(2, heights[index])}px` }}
            title={`${bar.label}: ${bar.value}${unit}`}
          />
          <span className="text-[10px] whitespace-nowrap text-gray-500">
            {bar.label}
          </span>
        </div>
      ))}
    </div>
  );
}
