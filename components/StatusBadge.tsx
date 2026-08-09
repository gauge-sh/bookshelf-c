import { Badge } from "./Badge";
import { statusLabel, statusTone } from "@/lib/status";

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge>;
}
