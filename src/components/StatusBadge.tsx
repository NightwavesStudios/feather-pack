import type { GearStatus } from "../types";
import { statusLabel } from "../lib/systems";

export function StatusBadge({ status }: { status: GearStatus }) {
  return (
    <span className={`status-badge status-${status}`}>
      <span className="status-dot" aria-hidden="true" />
      {statusLabel(status)}
    </span>
  );
}
