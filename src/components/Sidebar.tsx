import { useEffect, useRef } from "react";
import type { Gear, Pack, Unit } from "../types";
import { activityLabel } from "../lib/activities";
import { packReadiness } from "../lib/gear";
import { formatWeight, packTotals } from "../lib/weight";
import { DownloadIcon, FeatherMark, PlusIcon, UploadIcon } from "./icons";

export type WorkspaceView = "packs" | "gear";

interface SidebarProps {
  packs: Pack[];
  gear: Gear[];
  activePackId: string | null;
  view: WorkspaceView;
  unit: Unit;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onShowPacks: () => void;
  onShowGear: () => void;
  onUnitChange: (unit: Unit) => void;
  onDownload: () => void;
  onUpload: () => void;
}

export function Sidebar({
  packs,
  gear,
  activePackId,
  view,
  unit,
  onSelect,
  onCreate,
  onShowPacks,
  onShowGear,
  onUnitChange,
  onDownload,
  onUpload,
}: SidebarProps) {
  const packListRef = useRef<HTMLElement | null>(null);
  const activePackRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const list = packListRef.current;
    const button = activePackRef.current;
    if (!list || !button || view !== "packs") return;

    if (list.scrollWidth > list.clientWidth + 1) {
      const listRect = list.getBoundingClientRect();
      const buttonRect = button.getBoundingClientRect();
      const target =
        list.scrollLeft +
        (buttonRect.left - listRect.left) -
        (list.clientWidth - buttonRect.width) / 2;
      list.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
      return;
    }

    if (list.scrollHeight > list.clientHeight + 1) {
      button.scrollIntoView({ block: "nearest" });
    }
  }, [activePackId, view]);

  return (
    <aside className="sidebar">
      <div className="brand-row">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <FeatherMark size={30} />
          </span>
          <span className="brand-text">
            feather<span className="brand-dot">.</span>
          </span>
        </div>
        <div className="unit-toggle" role="group" aria-label="Weight unit">
          <button type="button" aria-pressed={unit === "metric"} onClick={() => onUnitChange("metric")}>
            g
          </button>
          <button type="button" aria-pressed={unit === "imperial"} onClick={() => onUnitChange("imperial")}>
            oz
          </button>
          <button type="button" aria-pressed={unit === "pounds"} onClick={() => onUnitChange("pounds")}>
            lbs
          </button>
        </div>
      </div>

      <nav className="workspace-nav" aria-label="Workspace">
        <button type="button" aria-pressed={view === "packs"} onClick={onShowPacks}>
          Packs
          <span>{packs.length}</span>
        </button>
        <button type="button" aria-pressed={view === "gear"} onClick={onShowGear}>
          Gear locker
          <span>{gear.length}</span>
        </button>
      </nav>

      <div className="packs-section">
        <div className="side-heading">
          <span>Your packs</span>
          <span>{packs.length}</span>
        </div>
        <nav className="pack-list" aria-label="Packs" ref={packListRef}>
          {packs.map((pack) => {
            const active = view === "packs" && pack.id === activePackId;
            const readiness = packReadiness(pack, gear);
            return (
              <button
                key={pack.id}
                type="button"
                className={`pack-btn${active ? " active" : ""}`}
                onClick={() => onSelect(pack.id)}
                ref={active ? activePackRef : undefined}
                aria-current={active ? "page" : undefined}
                title={`${pack.name || "Untitled pack"}${
                  readiness.needed > 0 ? ` — ${readiness.needed} still needed` : ""
                }`}
              >
                <span className="pack-btn-info">
                  <span className="pack-btn-name">{pack.name || "Untitled pack"}</span>
                  <span className="pack-btn-activity">{activityLabel(pack.activity)}</span>
                </span>
                <span className="pack-btn-meta">
                  {readiness.needed > 0 && (
                    <span
                      className="pack-need"
                      title={`${readiness.needed} ${readiness.needed === 1 ? "item" : "items"} still needed`}
                    >
                      {readiness.needed}
                    </span>
                  )}
                  <span className="pack-btn-weight">{formatWeight(packTotals(pack).base, unit)}</span>
                </span>
              </button>
            );
          })}
          {packs.length === 0 && <p className="pack-list-empty">No packs yet</p>}
          <button type="button" className="new-pack" onClick={onCreate}>
            <PlusIcon size={14} />
            New pack
          </button>
        </nav>
      </div>

      <div className="sidebar-foot">
        <div className="side-heading">
          <span>Backup</span>
        </div>
        <div className="backup-actions">
          <button type="button" className="btn" onClick={onDownload}>
            <DownloadIcon size={14} />
            Download
          </button>
          <button type="button" className="btn" onClick={onUpload}>
            <UploadIcon size={14} />
            Upload
          </button>
        </div>
        <p className="local-note">Autosaved in this browser</p>
      </div>
    </aside>
  );
}
