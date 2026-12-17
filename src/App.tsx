import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { StartingPoint } from "./data/startingPoints";
import type {
  Gear,
  GearDraft,
  Library,
  RequirementDraft,
  Setup,
  SetupContainer,
  SetupDraft,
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
  applyStartingPoint,
  deleteGearFromLibrary,
  deleteSetupFromLibrary,
  duplicateSetupInLibrary,
  gearUsageMap,
  updateGearInLibrary,
  updateRequirementInLibrary,
  updateSetupInLibrary,
  uniqueSetupName,
} from "./lib/systems";
import { mergeGearDuplicates } from "./lib/duplicates";
import { makeGear, makeRequirement, makeSetup } from "./lib/factories";
import { DiscoverView } from "./components/DiscoverView";
import { MySetupsView } from "./components/MySetupsView";
import { SetupDetailView } from "./components/SetupDetailView";
import { MyGearView } from "./components/MyGearView";
import { SettingsView } from "./components/SettingsView";
import { CreateSetupSheet, type SetupCreatorStep } from "./components/CreateSetupSheet";
import { ConfirmDialog } from "./components/ConfirmDialog";
import {
  BackpackIcon,
  BrandMark,
  CompassIcon,
  LayersIcon,
  SettingsIcon,
} from "./components/icons";

type Route =
  | { view: "discover" }
  | { view: "setups" }
  | { view: "setup"; setupId: string }
  | { view: "gear" }
  | { view: "settings" };

interface ConfirmState {
  title: string;
  message: string;
  confirmLabel: string;
  action: () => void;
}

interface SetupCreatorState {
  step?: SetupCreatorStep;
  activity?: string;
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
  if (parts[0] === "discover") return { view: "discover" };
  if (parts[0] === "gear") return { view: "gear" };
  if (parts[0] === "settings") return { view: "settings" };
  if (parts[0] === "setups" && parts[1]) return { view: "setup", setupId: parts[1] };
  if (parts[0] === "setups") return { view: "setups" };
  if (parts[0] === "templates") return { view: "discover" };
  if (parts[0] === "systems") {
    if (parts[2] === "configs" && parts[3]) {
      return { view: "setup", setupId: parts[3] };
    }
    return { view: "setups" };
  }
  return { view: "setups" };
}

function NotFound() {
  return (
    <div className="empty-panel">
      <h2>This setup is not here.</h2>
      <p>It may have been deleted. Your products are safe in My Gear.</p>
      <div className="empty-actions">
        <a className="btn primary" href="#/setups">
          Back to My Setups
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
    if (initial.migrated) return "Your saved setups moved to the new library.";
    if (initial.recoveredFromCorrupt) {
      return "Saved data could not be read. A recovery copy is kept and Kitnest started fresh.";
    }
    return null;
  });
  const [saveFailed, setSaveFailed] = useState(false);
  const saveFailedRef = useRef(false);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [setupCreator, setSetupCreator] = useState<SetupCreatorState | null>(null);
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
    let title = "Kitnest — Outdoor gear setups";
    if (route.view === "discover") title = "Discover · Kitnest";
    else if (route.view === "setups") title = "My Setups · Kitnest";
    else if (route.view === "gear") title = "My Gear · Kitnest";
    else if (route.view === "settings") title = "Settings / Backup · Kitnest";
    else if (route.view === "setup") {
      const setup = library.setups.find((entry) => entry.id === route.setupId);
      if (setup) title = `${setup.name} · Kitnest`;
    }
    document.title = title;
  }, [library.setups, route]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  /* ---------- Setups ---------- */

  const createScratchSetup = (draft: SetupDraft) => {
    const setup = makeSetup({ ...draft, name: uniqueSetupName(library.setups, draft.name) });
    setLibrary((current) => ({ ...current, setups: [...current.setups, setup] }));
    setSetupCreator(null);
    navigate(`/setups/${setup.id}`);
    notify(`${setup.name} created`);
  };

  const handleUseStartingPoint = (startingPoint: StartingPoint) => {
    const result = applyStartingPoint(library, startingPoint);
    setLibrary(result.library);
    setSetupCreator(null);
    navigate(`/setups/${result.setupId}`);
    notify(
      `${startingPoint.name} added to My Setups · ${result.addedRequirements} ${
        result.addedRequirements === 1 ? "requirement" : "requirements"
      }`,
    );
  };

  const duplicateSetup = (setupId: string) => {
    const result = duplicateSetupInLibrary(library, setupId);
    if (!result) return;
    const copy = result.library.setups.find((setup) => setup.id === result.setupId);
    setLibrary(result.library);
    setSetupCreator(null);
    navigate(`/setups/${result.setupId}`);
    notify(copy ? `Duplicated as ${copy.name}` : "Setup duplicated");
  };

  const updateSetup = (
    setupId: string,
    patch: { name?: string; activity?: string; description?: string },
  ) => {
    setLibrary((current) => updateSetupInLibrary(current, setupId, patch));
    notify("Setup details saved");
  };

  const setContainer = (setupId: string, container: SetupContainer | undefined) => {
    setLibrary((current) => updateSetupInLibrary(current, setupId, { container }));
    notify(container ? "Container saved" : "Container removed");
  };

  const requestDeleteSetup = (setup: Setup) => {
    const count = library.requirements.filter(
      (requirement) => requirement.setupId === setup.id,
    ).length;
    setConfirm({
      title: "Delete this setup?",
      message:
        count > 0
          ? `“${setup.name}” and its ${count} ${count === 1 ? "requirement" : "requirements"} will be removed. Products in My Gear stay as they are.`
          : `“${setup.name}” will be removed. Products in My Gear stay as they are.`,
      confirmLabel: "Delete setup",
      action: () => {
        setLibrary((current) => deleteSetupFromLibrary(current, setup.id));
        navigate("/setups");
        notify("Setup deleted");
      },
    });
  };

  /* ---------- Requirements and products ---------- */

  const createRequirement = (setupId: string, draft: RequirementDraft) => {
    const requirement = makeRequirement(setupId, draft);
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
    notify("Requirement removed");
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
    const names = usage.map((setup) => setup.name);
    setConfirm({
      title: "Delete this product?",
      message:
        usage.length > 0
          ? `“${gear.name}” is used in ${names.length} ${
              names.length === 1 ? "setup" : "setups"
            } (${names.slice(0, 3).join(", ")}${names.length > 3 ? `, +${names.length - 3} more` : ""}). Deleting it removes the product from My Gear and unassigns it. Requirements and setups stay.`
          : `“${gear.name}” will be removed from My Gear.`,
      confirmLabel: "Delete product",
      action: () => {
        setLibrary((current) => deleteGearFromLibrary(current, gear.id));
        notify(`${gear.name} deleted`);
      },
    });
  };

  /* ---------- Settings and backups ---------- */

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
  if (route.view === "discover") {
    content = (
      <DiscoverView
        onUseStartingPoint={handleUseStartingPoint}
        onCreateForActivity={(activity) => setSetupCreator({ step: "scratch", activity })}
      />
    );
  } else if (route.view === "setups") {
    content = <MySetupsView library={library} onCreateSetup={() => setSetupCreator({})} />;
  } else if (route.view === "setup") {
    const setup = library.setups.find((entry) => entry.id === route.setupId);
    content = setup ? (
      <SetupDetailView
        key={setup.id}
        setup={setup}
        library={library}
        unit={library.unit}
        onUpdateSetup={(patch) => updateSetup(setup.id, patch)}
        onDuplicateSetup={() => duplicateSetup(setup.id)}
        onRequestDeleteSetup={() => requestDeleteSetup(setup)}
        onCreateRequirement={(draft) => createRequirement(setup.id, draft)}
        onUpdateRequirement={updateRequirement}
        onRemoveRequirement={removeRequirement}
        onSetContainer={(container) => setContainer(setup.id, container)}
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

  const isSetupsRoute = route.view === "setups" || route.view === "setup";

  return (
    <>
      <div className="app-shell">
        <aside className="sidebar">
          <a className="brand" href="#/setups" aria-label="Kitnest home">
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
              href="#/discover"
              aria-current={route.view === "discover" ? "page" : undefined}
            >
              <CompassIcon size={16} />
              Discover
            </a>
            <a
              className="nav-link"
              href="#/setups"
              aria-current={isSetupsRoute ? "page" : undefined}
            >
              <LayersIcon size={16} />
              My Setups
              <span className="nav-count">{library.setups.length}</span>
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
          </nav>

          <div className="sidebar-foot">
            <a
              className="sidebar-settings"
              href="#/settings"
              aria-current={route.view === "settings" ? "page" : undefined}
            >
              <SettingsIcon size={14} />
              Settings &amp; Backup
            </a>
            <p className={`autosave-note${saveFailed ? " error" : ""}`} aria-live="polite">
              {saveFailed ? "Not saved. Storage is full or blocked." : "Saved in this browser"}
            </p>
          </div>
        </aside>

        <div className="app-body">
          <header className="mobile-top">
            <a className="brand" href="#/setups" aria-label="Kitnest home">
              <span className="brand-mark" aria-hidden="true">
                <BrandMark size={22} />
              </span>
              <span className="brand-name">
                kitnest<span>.</span>
              </span>
            </a>
            <a
              className="mobile-settings"
              href="#/settings"
              aria-current={route.view === "settings" ? "page" : undefined}
              aria-label="Settings and backup"
            >
              <SettingsIcon size={14} />
              <span>Settings</span>
            </a>
          </header>
          <main className="main">
            <div className="page">{content}</div>
          </main>
        </div>

        <nav className="tabbar" aria-label="Main navigation">
          <a
            className="tab-link"
            href="#/discover"
            aria-current={route.view === "discover" ? "page" : undefined}
            aria-label="Discover"
          >
            <CompassIcon size={19} />
            <span>Discover</span>
          </a>
          <a
            className="tab-link"
            href="#/setups"
            aria-current={isSetupsRoute ? "page" : undefined}
            aria-label="My Setups"
          >
            <LayersIcon size={19} />
            <span>My Setups</span>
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
        </nav>
      </div>

      {setupCreator && (
        <CreateSetupSheet
          setupCount={library.setups.length}
          setupOptions={library.setups.map((setup) => ({
            id: setup.id,
            name: setup.name,
            activity: setup.activity,
            description: setup.description,
            requirementCount: library.requirements.filter(
              (requirement) => requirement.setupId === setup.id,
            ).length,
          }))}
          initialStep={setupCreator.step}
          initialActivity={setupCreator.activity}
          onUseStartingPoint={handleUseStartingPoint}
          onCreateScratch={createScratchSetup}
          onDuplicateSetup={duplicateSetup}
          onClose={() => setSetupCreator(null)}
        />
      )}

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
