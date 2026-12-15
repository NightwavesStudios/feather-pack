import { useRef, type ChangeEvent } from "react";
import type { Library, ThemePreference, Unit } from "../types";
import { DownloadIcon, UploadIcon } from "./icons";

interface SettingsViewProps {
  library: Library;
  onUnitChange: (unit: Unit) => void;
  onThemeChange: (theme: ThemePreference) => void;
  onDownload: () => void;
  onImport: (text: string) => string;
  onNotify: (message: string) => void;
}

export function SettingsView({
  library,
  onUnitChange,
  onThemeChange,
  onDownload,
  onImport,
  onNotify,
}: SettingsViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    try {
      const text = await file.text();
      const summary = onImport(text);
      onNotify(summary);
    } catch (error) {
      onNotify(error instanceof Error ? error.message : "Couldn't read that backup.");
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void handleFile(file);
  };

  return (
    <div>
      <header className="page-head">
        <div className="page-title-block">
          <h1>Settings / Backup</h1>
          <p className="page-lede">Units, appearance, and a safe copy of your gear systems.</p>
        </div>
      </header>

      <div className="settings-grid">
        <section className="setting-card">
          <div className="setting-row">
            <div>
              <h2>Weight units</h2>
              <p>Weights are stored in grams and shown in the unit you pick.</p>
            </div>
            <div className="segmented" role="group" aria-label="Weight unit">
              {(
                [
                  ["metric", "g", "Grams"],
                  ["imperial", "oz", "Ounces"],
                  ["pounds", "lb", "Pounds"],
                ] as const
              ).map(([value, label, ariaLabel]) => (
                <button
                  key={value}
                  type="button"
                  aria-label={ariaLabel}
                  aria-pressed={library.unit === value}
                  onClick={() => onUnitChange(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="setting-card">
          <div className="setting-row">
            <div>
              <h2>Appearance</h2>
              <p>System follows the light or dark setting on this device.</p>
            </div>
            <div className="segmented" role="group" aria-label="Appearance">
              {(
                [
                  ["system", "System"],
                  ["light", "Light"],
                  ["dark", "Dark"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={library.theme === value}
                  onClick={() => onThemeChange(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="setting-card">
          <div>
            <h2>Backup &amp; restore</h2>
            <p>
              Kitnest saves everything in this browser. Download a backup before switching devices,
              or import one to bring your gear and systems across.
            </p>
          </div>
          <p className="backup-stats">
            {library.gear.length} {library.gear.length === 1 ? "product" : "products"} ·{" "}
            {library.requirements.length}{" "}
            {library.requirements.length === 1 ? "component" : "components"} ·{" "}
            {library.systems.length} {library.systems.length === 1 ? "system" : "systems"} ·{" "}
            {library.configurations.length}{" "}
            {library.configurations.length === 1 ? "configuration" : "configurations"}
          </p>
          <div className="backup-actions">
            <button type="button" className="btn primary" onClick={onDownload}>
              <DownloadIcon size={14} />
              Download backup
            </button>
            <button type="button" className="btn" onClick={() => fileInputRef.current?.click()}>
              <UploadIcon size={14} />
              Import backup
            </button>
          </div>
          <p className="settings-note">
            Importing merges records and never deletes your local data. Version 3 backups upgrade on
            import. Older backups bring in their products; old packs are not imported.
          </p>
        </section>

        <section className="setting-card">
          <div>
            <h2>Local-first</h2>
            <p>
              No account, no server, no tracking. Your products and systems stay in this browser
              until you export them.
            </p>
          </div>
        </section>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={handleFileChange}
      />
    </div>
  );
}
