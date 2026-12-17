import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SystemTemplate } from "./data/templates";
import type {
  Configuration,
  Gear,
  GearDraft,
  GearSystem,
  Library,
  RequirementDraft,
  ThemePreference,
  Unit,
} from "./types";
import {
  describeImport,
  downloadBackup,
  loadLibrary,
  mergeImportedLibrary,
  readBackupFile,
  saveLibrary,
} from "./lib/library";
import {
  applyTemplate,
  deleteConfigurationFromLibrary,
  deleteGearFromLibrary,
  deleteSystemFromLibrary,
  duplicateConfigurationInLibrary,
  gearUsageMap,
  updateConfigurationFromTemplate,
  updateGearInLibrary,
  updateRequirementInLibrary,
  uniqueConfigurationName,
} from "./lib/systems";
import { mergeGearDuplicates } from "./lib/duplicates";
import { makeConfiguration, makeGear, makeRequirement, makeSystem } from "./lib/factories";
import { createId } from "./lib/ids";
import { SystemsView } from "./components/SystemsView";
import { SystemView } from "./components/SystemView";
import { ConfigurationView } from "./components/ConfigurationView";
import { MyGearView } from "./components/MyGearView";
import { TemplatesView } from "./components/TemplatesView";
import { SettingsView } from "./components/SettingsView";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { BackpackIcon, BrandMark, LayersIcon, SettingsIcon, TemplatesIcon } from "./components/icons";

type Route =
  | { view: "systems" }
  | { view: "system"; systemId: string }
  | { view: "configuration"; systemId: string; configId: string }
  | { view: "gear" }
  | { view: "templates" }
  | { view: "settings" };

interface ConfirmState {
  title: string;
  message: string;
  confirmLabel: string;
  action: () => void;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, "").split("?")[0];
  const parts = path.split("/").filter(Boolean).map(safeDecode);
  if (parts[0] === "gear") return { view: "gear" };
  if (parts[0] === "templates") return { view: "templates" };
  if (parts[0] === "settings") return { view: "settings" };
  if (parts[0] === "systems" && parts[1]) {
    if (parts[2] === "configs" && parts[3]) {
      return { view: "configuration", systemId: parts[1], configId: parts[3] };
    }
    return { view: "system", systemId: parts[1] };
  }
  return { view: "systems" };
}

function NotFound() {
  return (
    <div className="empty-panel">
      <h2>This page moved or was deleted.</h2>
      <p>The system or configuration you opened is no longer here. Your gear is safe in My Gear.</p>
      <div className="empty-actions">
        <a className="btn primary" href="#/systems">
          Back to Systems
        </a>
        <a className="btn" href="#/gear">
          Open My Gear
        </a>
      </div>
    </div>
  );
}

export default function App() {
  const [initial] = useState(() => loadLibrary());
  const [library, setLibrary] = useState<Library>(initial.library);
  const [toast, setToast] = useState<string | null>(() => {
    if (initial.migrated) return "Your gear moved to the new systems workspace.";
    if (initial.recoveredFromCorrupt) {
      return "Saved data could not be read. A recovery copy is kept and Kitnest started fresh.";
    }
    return null;
  });
  const [saveFailed, setSaveFailed] = useState(false);
  const saveFailedRef = useRef(false);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [hash, setHash] = useState(() => window.location.hash);

  const route = useMemo(() => parseRoute(hash), [hash]);
  const notify = useCallback((message: string) => setToast(message), []);

  const navigate = useCallback((path: string) => {
    const target = `#${path.startsWith("/") ? path : `/${path}`}`;
    if (window.location.hash === target) return;
    window.location.hash = target;
  }, []);

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [hash]);

  useEffect(() => {
    const saved = saveLibrary(library);
    setSaveFailed(!saved);
    if (!saved && !saveFailedRef.current) {
      notify("Changes are not saved. Browser storage is full or blocked.");
    }
    saveFailedRef.current = !saved;
  }, [library, notify]);

  useEffect(() => {
    const root = document.documentElement;
    if (library.theme === "system") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", library.theme);
  }, [library.theme]);

  useEffect(() => {
    let title = "Kitnest — Outdoor gear systems";
    if (route.view === "systems") title = "Systems · Kitnest";
    else if (route.view === "gear") title = "My Gear · Kitnest";
    else if (route.view === "templates") title = "Templates · Kitnest";
    else if (route.view === "settings") title = "Settings / Backup · Kitnest";
    else if (route.view === "system") {
      const system = library.systems.find((entry) => entry.id === route.systemId);
      if (system) title = `${system.name} · Kitnest`;
    } else if (route.view === "configuration") {
      const config = library.configurations.find((entry) => entry.id === route.configId);
      if (config) title = `${config.name} · Kitnest`;
    }
    document.title = title;
  }, [library.configurations, library.systems, route]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  /* ---------- Systems and configurations ---------- */

  const createSystem = (name: string) => {
    const system = makeSystem(name);
    setLibrary((current) => ({ ...current, systems: [...current.systems, system] }));
    navigate(`/systems/${system.id}`);
    notify(`${system.name} created`);
  };

  const renameSystem = (systemId: string, name: string) => {
    setLibrary((current) => ({
      ...current,
      systems: current.systems.map((system) =>
        system.id === systemId ? { ...system, name } : system,
      ),
    }));
  };

  const addConfiguration = (systemId: string, name: string) => {
    const configuration = makeConfiguration(
      systemId,
      uniqueConfigurationName(library.configurations, systemId, name),
      createId("cfg"),
    );
    setLibrary((current) => ({
      ...current,
      configurations: [...current.configurations, configuration],
    }));
    navigate(`/systems/${systemId}/configs/${configuration.id}`);
  };

  const renameConfiguration = (configurationId: string, name: string) => {
    setLibrary((current) => ({
      ...current,
      configurations: current.configurations.map((config) =>
        config.id === configurationId ? { ...config, name } : config,
      ),
    }));
  };

  const duplicateConfiguration = (configurationId: string) => {
    const result = duplicateConfigurationInLibrary(library, configurationId);
    if (!result) return;
    const copy = result.library.configurations.find((config) => config.id === result.configurationId);
    setLibrary(result.library);
    if (copy) navigate(`/systems/${copy.systemId}/configs/${copy.id}`);
    notify(copy ? `Duplicated as ${copy.name}` : "Configuration duplicated");
  };

  const requestDeleteConfiguration = (configuration: Configuration) => {
    const count = library.requirements.filter(
      (requirement) => requirement.configurationId === configuration.id,
    ).length;
    setConfirm({
      title: "Delete this configuration?",
      message:
        count > 0
          ? `“${configuration.name}” and its ${count} ${count === 1 ? "component" : "components"} will be removed. Products in My Gear stay as they are.`
          : `“${configuration.name}” will be removed. Products in My Gear stay as they are.`,
      confirmLabel: "Delete configuration",
      action: () => {
        setLibrary((current) => deleteConfigurationFromLibrary(current, configuration.id));
        navigate(`/systems/${configuration.systemId}`);
        notify("Configuration deleted");
      },
    });
  };

  const requestDeleteSystem = (system: GearSystem) => {
    const count = library.configurations.filter((config) => config.systemId === system.id).length;
    setConfirm({
      title: `Delete ${system.name}?`,
      message:
        count > 0
          ? `This removes ${system.name} and its ${count} ${count === 1 ? "configuration" : "configurations"}. Products in My Gear stay as they are.`
          : `This removes ${system.name}. Products in My Gear stay as they are.`,
      confirmLabel: "Delete system",
      action: () => {
        setLibrary((current) => deleteSystemFromLibrary(current, system.id));
        navigate("/systems");
        notify(`${system.name} deleted`);
      },
    });
  };

  /* ---------- Components and products ---------- */

  const createRequirement = (configurationId: string, draft: RequirementDraft) => {
    const requirement = makeRequirement(configurationId, draft);
    setLibrary((current) => ({
      ...current,
      requirements: [...current.requirements, requirement],
    }));
    notify(`${requirement.name} added`);
  };

  const updateRequirement = (requirementId: string, draft: RequirementDraft) => {
    setLibrary((current) => updateRequirementInLibrary(current, requirementId, draft));
  };

  const removeRequirement = (requirementId: string) => {
    setLibrary((current) => ({
      ...current,
      requirements: current.requirements.filter((requirement) => requirement.id !== requirementId),
    }));
    notify("Component removed");
  };

  const createProduct = (draft: GearDraft): Gear => {
    const gear = makeGear(draft);
    setLibrary((current) => ({ ...current, gear: [gear, ...current.gear] }));
    notify(`${gear.name} added to My Gear`);
    return gear;
  };

  const updateGear = (gearId: string, patch: Partial<Omit<Gear, "id">>) => {
    setLibrary((current) => updateGearInLibrary(current, gearId, patch));
  };

  const mergeGear = (keepId: string, duplicateIds: string[]) => {
    const keep = library.gear.find((entry) => entry.id === keepId);
    if (!keep || duplicateIds.length === 0) return;
    setLibrary((current) => mergeGearDuplicates(current, keepId, duplicateIds));
    notify(
      `Merged ${duplicateIds.length} ${duplicateIds.length === 1 ? "duplicate" : "duplicates"} into ${keep.name}`,
    );
  };

  const requestDeleteGear = (gear: Gear) => {
    const usage = gearUsageMap(library).get(gear.id) ?? [];
    const names = usage.map(({ configuration }) => configuration.name);
    setConfirm({
      title: "Delete this product?",
      message:
        usage.length > 0
          ? `“${gear.name}” is used in ${names.length} ${
              names.length === 1 ? "configuration" : "configurations"
            } (${names.slice(0, 3).join(", ")}${names.length > 3 ? `, +${names.length - 3} more` : ""}). Deleting it removes the product from My Gear and unassigns it. The components stay.`
          : `“${gear.name}” will be removed from My Gear.`,
      confirmLabel: "Delete product",
      action: () => {
        setLibrary((current) => deleteGearFromLibrary(current, gear.id));
        notify(`${gear.name} deleted`);
      },
    });
  };

  /* ---------- Templates, settings, backups ---------- */

  const handleApplyTemplate = (template: SystemTemplate) => {
    const result = applyTemplate(library, template);
    setLibrary(result.library);
    navigate(`/systems/${result.systemId}/configs/${result.configurationId}`);
    notify(
      `Added ${template.name} · ${result.addedRequirements} ${
        result.addedRequirements === 1 ? "component" : "components"
      }`,
    );
  };

  const handleUpdateTemplate = (template: SystemTemplate) => {
    const result = updateConfigurationFromTemplate(library, template);
    if (!result) return;
    const configuration = library.configurations.find((entry) => entry.id === result.configurationId);
    setLibrary(result.library);
    if (result.addedRequirements === 0) {
      notify(`${template.name} is already up to date`);
      return;
    }
    notify(
      `Added ${result.addedRequirements} new ${
        result.addedRequirements === 1 ? "component" : "components"
      } to ${configuration?.name ?? template.name}`,
    );
  };

  const setUnit = (unit: Unit) => setLibrary((current) => ({ ...current, unit }));

  const setTheme = (theme: ThemePreference) =>
    setLibrary((current) => ({ ...current, theme }));

  const handleDownload = () => {
    downloadBackup(library);
    notify("Backup downloaded");
  };

  const handleImport = (text: string): string => {
    const bundle = readBackupFile(text);
    const result = mergeImportedLibrary(library, bundle);
    setLibrary(result.library);
    return describeImport(result);
  };

  /* ---------- Render ---------- */

  let content;
  if (route.view === "systems") {
    content = (
      <SystemsView library={library} onCreateSystem={createSystem} onApplyTemplate={handleApplyTemplate} />
    );
  } else if (route.view === "system") {
    const system = library.systems.find((entry) => entry.id === route.systemId);
    content = system ? (
      <SystemView
        key={system.id}
        system={system}
        library={library}
        unit={library.unit}
        onRenameSystem={(name) => renameSystem(system.id, name)}
        onRequestDeleteSystem={() => requestDeleteSystem(system)}
        onCreateConfig={(name) => addConfiguration(system.id, name)}
        onApplyTemplate={handleApplyTemplate}
      />
    ) : (
      <NotFound />
    );
  } else if (route.view === "configuration") {
    const system = library.systems.find((entry) => entry.id === route.systemId);
    const configuration = library.configurations.find(
      (entry) => entry.id === route.configId && entry.systemId === route.systemId,
    );
    content =
      system && configuration ? (
        <ConfigurationView
          key={configuration.id}
          system={system}
          configuration={configuration}
          library={library}
          unit={library.unit}
          onRenameConfig={(name) => renameConfiguration(configuration.id, name)}
          onDuplicateConfig={() => duplicateConfiguration(configuration.id)}
          onRequestDeleteConfig={() => requestDeleteConfiguration(configuration)}
          onCreateRequirement={(draft) => createRequirement(configuration.id, draft)}
          onUpdateRequirement={updateRequirement}
          onRemoveRequirement={removeRequirement}
          onCreateProduct={createProduct}
        />
      ) : (
        <NotFound />
      );
  } else if (route.view === "gear") {
    content = (
      <MyGearView
        library={library}
        unit={library.unit}
        onAddGear={createProduct}
        onUpdateGear={updateGear}
        onRequestDeleteGear={requestDeleteGear}
        onMergeGear={mergeGear}
      />
    );
  } else if (route.view === "templates") {
    content = (
      <TemplatesView
        library={library}
        onApplyTemplate={handleApplyTemplate}
        onUpdateTemplate={handleUpdateTemplate}
      />
    );
  } else {
    content = (
      <SettingsView
        library={library}
        onUnitChange={setUnit}
        onThemeChange={setTheme}
        onDownload={handleDownload}
        onImport={handleImport}
        onNotify={notify}
      />
    );
  }

  const isSystemsRoute =
    route.view === "systems" || route.view === "system" || route.view === "configuration";

  return (
    <>
      <div className="app-shell">
        <aside className="sidebar">
          <a className="brand" href="#/systems" aria-label="Kitnest home">
            <span className="brand-mark" aria-hidden="true">
              <BrandMark size={24} />
            </span>
            <span className="brand-name">
              kitnest<span>.</span>
            </span>
          </a>

          <nav className="nav" aria-label="Main navigation">
            <a
              className="nav-link"
              href="#/systems"
              aria-current={isSystemsRoute ? "page" : undefined}
            >
              <LayersIcon size={16} />
              Systems
            </a>
            <a
              className="nav-link"
              href="#/gear"
              aria-current={route.view === "gear" ? "page" : undefined}
            >
              <BackpackIcon size={16} />
              My Gear
              <span className="nav-count">{library.gear.length}</span>
            </a>
            <a
              className="nav-link"
              href="#/templates"
              aria-current={route.view === "templates" ? "page" : undefined}
            >
              <TemplatesIcon size={16} />
              Templates
            </a>
            <a
              className="nav-link"
              href="#/settings"
              aria-current={route.view === "settings" ? "page" : undefined}
            >
              <SettingsIcon size={16} />
              Settings / Backup
            </a>
          </nav>

          <div className="sidebar-foot">
            <p className={`autosave-note${saveFailed ? " error" : ""}`} aria-live="polite">
              {saveFailed ? "Not saved. Storage is full or blocked." : "Saved in this browser"}
            </p>
          </div>
        </aside>

        <div className="app-body">
          <header className="mobile-top">
            <a className="brand" href="#/systems" aria-label="Kitnest home">
              <span className="brand-mark" aria-hidden="true">
                <BrandMark size={22} />
              </span>
              <span className="brand-name">
                kitnest<span>.</span>
              </span>
            </a>
            <span className="mobile-note">Local-first gear systems</span>
          </header>
          <main className="main">
            <div className="page">{content}</div>
          </main>
        </div>

        <nav className="tabbar" aria-label="Main navigation">
          <a
            className="tab-link"
            href="#/systems"
            aria-current={isSystemsRoute ? "page" : undefined}
            aria-label="Systems"
          >
            <LayersIcon size={19} />
            <span>Systems</span>
          </a>
          <a
            className="tab-link"
            href="#/gear"
            aria-current={route.view === "gear" ? "page" : undefined}
            aria-label="My Gear"
          >
            <BackpackIcon size={19} />
            <span>My Gear</span>
          </a>
          <a
            className="tab-link"
            href="#/templates"
            aria-current={route.view === "templates" ? "page" : undefined}
            aria-label="Templates"
          >
            <TemplatesIcon size={18} />
            <span>Templates</span>
          </a>
          <a
            className="tab-link"
            href="#/settings"
            aria-current={route.view === "settings" ? "page" : undefined}
            aria-label="Settings and backup"
          >
            <SettingsIcon size={18} />
            <span>Settings</span>
          </a>
        </nav>
      </div>

      {confirm && (
        <ConfirmDialog
          title={confirm.title}
          message={confirm.message}
          confirmLabel={confirm.confirmLabel}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            const action = confirm.action;
            setConfirm(null);
            action();
          }}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}
