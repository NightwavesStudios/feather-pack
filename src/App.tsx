import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import type {
  Activity,
  Category,
  CategoryDrop,
  DragState,
  Gear,
  GearDraft,
  GearItem,
  ItemDrop,
  Library,
  Pack,
  Unit,
} from "./types";
import { ACTIVITIES, isActivity } from "./lib/activities";
import { packReadiness } from "./lib/gear";
import { packTotals } from "./lib/weight";
import { clonePack, makeCategory, makeGear, makeItemForGear, makePack } from "./lib/factories";
import { downloadBackup, loadLibrary, mergeBundle, readBackupFile, saveLibrary } from "./lib/library";
import { buildShareUrl, clearSharedParam, readSharedPack } from "./lib/share";
import { Sidebar, type WorkspaceView } from "./components/Sidebar";
import { Summary } from "./components/Summary";
import { CategoryCard } from "./components/CategoryCard";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { ShareDialog } from "./components/ShareDialog";
import { GearLocker } from "./components/GearLocker";
import { LockerPicker } from "./components/LockerPicker";
import { PackReadiness } from "./components/PackReadiness";
import {
  ChevronDownIcon,
  CopyIcon,
  FeatherMark,
  PlusIcon,
  ShareIcon,
  TrashIcon,
} from "./components/icons";

interface ConfirmState {
  title: string;
  message: string;
  confirmLabel: string;
  action: () => void;
}

export default function App() {
  const hadSharedPack = useRef(false);
  const [library, setLibrary] = useState<Library>(() => {
    const base = loadLibrary();
    const shared = readSharedPack();
    if (!shared) return base;

    hadSharedPack.current = true;
    const merged = mergeBundle(
      base,
      { packs: [shared.pack], gear: shared.gear },
      false,
    );
    return { ...merged.library, activePackId: shared.pack.id };
  });
  const [view, setView] = useState<WorkspaceView>("packs");
  const [drag, setDrag] = useState<DragState | null>(null);
  const [itemDrop, setItemDrop] = useState<ItemDrop | null>(null);
  const [categoryDrop, setCategoryDrop] = useState<CategoryDrop | null>(null);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [toast, setToast] = useState<string | null>(() =>
    hadSharedPack.current ? "Shared pack loaded" : null,
  );
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const titleRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activePack = library.packs.find((pack) => pack.id === library.activePackId) ?? library.packs[0] ?? null;
  const totals = activePack ? packTotals(activePack) : { base: 0, worn: 0, consumable: 0, total: 0, count: 0 };
  const gearById = useMemo(() => new Map(library.gear.map((entry) => [entry.id, entry])), [library.gear]);
  const readiness = useMemo(
    () => (activePack ? packReadiness(activePack, gearById) : null),
    [activePack, gearById],
  );

  useEffect(() => {
    saveLibrary(library);
  }, [library]);

  useEffect(() => {
    document.title =
      view === "gear"
        ? "Gear locker · Feather"
        : activePack
          ? `${activePack.name || "Untitled pack"} · Feather`
          : "Feather — gear tracker & pack planner";
  }, [activePack, view]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    clearSharedParam();
  }, []);

  const notify = (message: string) => setToast(message);

  const mutatePack = (packId: string, mutate: (pack: Pack) => Pack) => {
    setLibrary((current) => ({
      ...current,
      packs: current.packs.map((pack) => (pack.id === packId ? mutate(pack) : pack)),
    }));
  };

  const mutateCategory = (packId: string, categoryId: string, mutate: (category: Category) => Category) => {
    mutatePack(packId, (pack) => ({
      ...pack,
      categories: pack.categories.map((category) => (category.id === categoryId ? mutate(category) : category)),
    }));
  };

  const setUnit = (unit: Unit) => setLibrary((current) => ({ ...current, unit }));

  const selectPack = (id: string) => {
    setLibrary((current) => ({ ...current, activePackId: id }));
    setView("packs");
  };

  const createPack = () => {
    const pack = makePack("Untitled pack", "backpacking");
    setLibrary((current) => ({ ...current, packs: [pack, ...current.packs], activePackId: pack.id }));
    setView("packs");
    window.setTimeout(() => {
      titleRef.current?.focus();
      titleRef.current?.select();
    }, 60);
  };

  const renamePack = (name: string) => {
    if (!activePack) return;
    mutatePack(activePack.id, (pack) => ({ ...pack, name }));
  };

  const setPackActivity = (activity: Activity) => {
    if (!activePack) return;
    mutatePack(activePack.id, (pack) => ({ ...pack, activity }));
  };

  const duplicatePack = () => {
    if (!activePack) return;
    const copy = clonePack(activePack, `${activePack.name || "Pack"} copy`);
    setLibrary((current) => {
      const packs = [...current.packs];
      const index = packs.findIndex((pack) => pack.id === activePack.id);
      packs.splice(index + 1, 0, copy);
      return { ...current, packs, activePackId: copy.id };
    });
    notify("Pack duplicated");
  };

  const openShare = () => {
    if (!activePack) return;
    setShareUrl(buildShareUrl(activePack, library.gear));
  };

  const copyShareLink = async () => {
    if (!shareUrl) return;
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(shareUrl);
      notify("Share link copied");
    } catch {
      notify("Select the link and copy it");
    }
  };

  const requestDeletePack = () => {
    if (!activePack) return;
    const packId = activePack.id;
    setConfirm({
      title: "Delete this pack?",
      message: `“${activePack.name || "Untitled pack"}” and its packing list will be deleted. Your gear stays in the locker.`,
      confirmLabel: "Delete pack",
      action: () => {
        setLibrary((current) => {
          const packs = current.packs.filter((pack) => pack.id !== packId);
          return {
            ...current,
            packs,
            activePackId: packs.some((pack) => pack.id === current.activePackId)
              ? current.activePackId
              : packs[0]?.id ?? null,
          };
        });
        notify("Pack deleted");
      },
    });
  };

  const addCategory = () => {
    if (!activePack) return;
    mutatePack(activePack.id, (pack) => ({
      ...pack,
      categories: [...pack.categories, makeCategory("New category")],
    }));
  };

  const renameCategory = (categoryId: string, name: string) => {
    if (!activePack) return;
    mutateCategory(activePack.id, categoryId, (category) => ({ ...category, name }));
  };

  const requestDeleteCategory = (category: Category) => {
    if (!activePack) return;
    const count = category.items.reduce((sum, item) => sum + item.qty, 0);
    setConfirm({
      title: "Delete category?",
      message:
        count > 0
          ? `“${category.name || "Untitled category"}” and its ${count} ${count === 1 ? "item" : "items"} will be removed from this pack. The gear stays in your locker.`
          : `“${category.name || "Untitled category"}” will be removed from this pack.`,
      confirmLabel: "Delete category",
      action: () => {
        mutatePack(activePack.id, (pack) => ({
          ...pack,
          categories: pack.categories.filter((entry) => entry.id !== category.id),
        }));
        notify("Category deleted");
      },
    });
  };

  const addGear = (draft: GearDraft) => {
    const gear = makeGear(draft.name, draft.grams, draft.category, draft.activities, draft.owned, {
      brand: draft.brand,
      specs: draft.specs,
      sourceName: draft.sourceName,
      sourceUrl: draft.sourceUrl,
      value: draft.value,
    });
    setLibrary((current) => ({ ...current, gear: [gear, ...current.gear] }));
    notify("Gear added to locker");
  };

  const updateGear = (gearId: string, patch: Partial<Gear>) => {
    setLibrary((current) => {
      const nextGear = current.gear.map((entry) =>
        entry.id === gearId ? { ...entry, ...patch } : entry,
      );
      if (patch.name === undefined && patch.grams === undefined) {
        return { ...current, gear: nextGear };
      }

      const nextPacks = current.packs.map((pack) => ({
        ...pack,
        categories: pack.categories.map((category) => ({
          ...category,
          items: category.items.map((item) =>
            item.gearId === gearId
              ? {
                  ...item,
                  ...(patch.name !== undefined ? { name: patch.name } : {}),
                  ...(patch.grams !== undefined ? { grams: patch.grams } : {}),
                }
              : item,
          ),
        })),
      }));

      return { ...current, gear: nextGear, packs: nextPacks };
    });
  };

  const toggleGearOwned = (gearId: string) => {
    setLibrary((current) => ({
      ...current,
      gear: current.gear.map((entry) =>
        entry.id === gearId ? { ...entry, owned: !entry.owned } : entry,
      ),
    }));
  };

  const requestDeleteGear = (gear: Gear) => {
    const usedIn = library.packs.filter((pack) =>
      pack.categories.some((category) => category.items.some((item) => item.gearId === gear.id)),
    );
    setConfirm({
      title: "Delete this gear?",
      message:
        usedIn.length > 0
          ? `“${gear.name}” is used in ${usedIn.length} ${usedIn.length === 1 ? "pack" : "packs"}. Deleting it also removes it from ${usedIn.length === 1 ? "that pack" : "those packs"}.`
          : `“${gear.name}” will be removed from your gear locker.`,
      confirmLabel: "Delete gear",
      action: () => {
        setLibrary((current) => ({
          ...current,
          gear: current.gear.filter((entry) => entry.id !== gear.id),
          packs: current.packs.map((pack) => ({
            ...pack,
            categories: pack.categories.map((category) => ({
              ...category,
              items: category.items.filter((item) => item.gearId !== gear.id),
            })),
          })),
        }));
        notify("Gear deleted");
      },
    });
  };

  const addItem = (categoryId: string, name: string, grams: number) => {
    if (!activePack) return;
    const packId = activePack.id;
    setLibrary((current) => {
      const pack = current.packs.find((entry) => entry.id === packId);
      const category = pack?.categories.find((entry) => entry.id === categoryId);
      if (!pack || !category) return current;

      let record = current.gear.find(
        (entry) => entry.name.trim().toLowerCase() === name.trim().toLowerCase() && entry.grams === grams,
      );
      let nextGear = current.gear;
      if (!record) {
        record = makeGear(
          name,
          grams,
          category.name.trim() || "Uncategorised",
          [pack.activity],
          true,
        );
        nextGear = [record, ...current.gear];
      } else if (!record.activities.includes(pack.activity)) {
        const updated = { ...record, activities: [...record.activities, pack.activity] };
        nextGear = current.gear.map((entry) => (entry.id === updated.id ? updated : entry));
        record = updated;
      }

      const item = makeItemForGear(record);
      return {
        ...current,
        gear: nextGear,
        packs: current.packs.map((entry) =>
          entry.id === packId
            ? {
                ...entry,
                categories: entry.categories.map((entryCategory) =>
                  entryCategory.id === categoryId
                    ? { ...entryCategory, items: [...entryCategory.items, item] }
                    : entryCategory,
                ),
              }
            : entry,
        ),
      };
    });
  };

  const addItemsFromLocker = (gearIds: string[]) => {
    if (!activePack) return;
    const existingIds = new Set(
      activePack.categories.flatMap((category) => category.items.map((item) => item.gearId)),
    );
    const additions = gearIds
      .map((id) => library.gear.find((entry) => entry.id === id))
      .filter((entry): entry is Gear => entry !== undefined && !existingIds.has(entry.id));

    if (additions.length === 0) {
      setPickerOpen(false);
      notify("Those items are already in this pack");
      return;
    }

    setLibrary((current) => {
      const pack = current.packs.find((entry) => entry.id === activePack.id);
      if (!pack) return current;
      const categories = pack.categories.map((category) => ({
        ...category,
        items: [...category.items],
      }));

      for (const record of additions) {
        if (categories.some((category) => category.items.some((item) => item.gearId === record.id))) {
          continue;
        }
        let category = categories.find(
          (entry) => entry.name.trim().toLowerCase() === record.category.trim().toLowerCase(),
        );
        if (!category) {
          category = makeCategory(record.category);
          categories.push(category);
        }
        category.items.push(makeItemForGear(record));
      }

      return {
        ...current,
        packs: current.packs.map((entry) =>
          entry.id === pack.id ? { ...entry, categories } : entry,
        ),
      };
    });

    setPickerOpen(false);
    notify(`Added ${additions.length} ${additions.length === 1 ? "item" : "items"} from your locker`);
  };

  const updateItem = (categoryId: string, itemId: string, patch: Partial<GearItem>) => {
    if (!activePack) return;
    const packId = activePack.id;
    setLibrary((current) => {
      const pack = current.packs.find((entry) => entry.id === packId);
      const category = pack?.categories.find((entry) => entry.id === categoryId);
      const target = category?.items.find((entry) => entry.id === itemId);
      if (!pack || !target) return current;

      const gearId = target.gearId;
      const nextGear =
        gearId && (patch.name !== undefined || patch.grams !== undefined)
          ? current.gear.map((entry) =>
              entry.id === gearId
                ? {
                    ...entry,
                    ...(patch.name !== undefined ? { name: patch.name } : {}),
                    ...(patch.grams !== undefined ? { grams: patch.grams } : {}),
                  }
                : entry,
            )
          : current.gear;

      const nextPacks = current.packs.map((entry) => ({
        ...entry,
        categories: entry.categories.map((entryCategory) => ({
          ...entryCategory,
          items: entryCategory.items.map((item) => {
            if (
              entry.id === packId &&
              entryCategory.id === categoryId &&
              item.id === itemId
            ) {
              return { ...item, ...patch };
            }
            if (gearId && item.gearId === gearId) {
              return {
                ...item,
                ...(patch.name !== undefined ? { name: patch.name } : {}),
                ...(patch.grams !== undefined ? { grams: patch.grams } : {}),
              };
            }
            return item;
          }),
        })),
      }));

      return { ...current, gear: nextGear, packs: nextPacks };
    });
  };

  const deleteItem = (categoryId: string, itemId: string) => {
    if (!activePack) return;
    mutateCategory(activePack.id, categoryId, (category) => ({
      ...category,
      items: category.items.filter((item) => item.id !== itemId),
    }));
  };

  const beginItemDrag = (categoryId: string, itemId: string) => {
    setDrag({ kind: "item", categoryId, itemId });
    setItemDrop(null);
    setCategoryDrop(null);
  };

  const beginCategoryDrag = (categoryId: string) => {
    setDrag({ kind: "category", categoryId });
    setItemDrop(null);
    setCategoryDrop(null);
  };

  const hoverItem = (categoryId: string, beforeId: string | null) => {
    setItemDrop((current) =>
      current && current.categoryId === categoryId && current.beforeId === beforeId
        ? current
        : { categoryId, beforeId },
    );
  };

  const hoverCategory = (categoryId: string, after: boolean) => {
    setCategoryDrop((current) =>
      current && current.categoryId === categoryId && current.after === after
        ? current
        : { categoryId, after },
    );
  };

  const endDrag = () => {
    setDrag(null);
    setItemDrop(null);
    setCategoryDrop(null);
  };

  const moveItem = (packId: string, fromId: string, toId: string, itemId: string, beforeId: string | null) => {
    setLibrary((current) => ({
      ...current,
      packs: current.packs.map((pack) => {
        if (pack.id !== packId) return pack;
        const moving = pack.categories.find((category) => category.id === fromId)?.items.find((item) => item.id === itemId);
        if (!moving) return pack;

        const categories = pack.categories.map((category) => {
          if (category.id === fromId) {
            return { ...category, items: category.items.filter((item) => item.id !== itemId) };
          }
          return { ...category, items: [...category.items] };
        });
        const target = categories.find((category) => category.id === toId);
        if (!target) return pack;

        const index = beforeId ? target.items.findIndex((item) => item.id === beforeId) : -1;
        target.items.splice(index >= 0 ? index : target.items.length, 0, moving);
        return { ...pack, categories };
      }),
    }));
  };

  const dropItem = (packId: string, categoryId: string, beforeId: string | null) => {
    if (!drag || drag.kind !== "item") return;
    if (beforeId !== drag.itemId) {
      moveItem(packId, drag.categoryId, categoryId, drag.itemId, beforeId);
    }
    endDrag();
  };

  const dropCategory = (packId: string, targetId: string) => {
    if (!drag || drag.kind !== "category" || !categoryDrop) {
      endDrag();
      return;
    }
    const movingId = drag.categoryId;
    if (movingId === targetId) {
      endDrag();
      return;
    }
    const after = categoryDrop.categoryId === targetId && categoryDrop.after;

    setLibrary((current) => ({
      ...current,
      packs: current.packs.map((pack) => {
        if (pack.id !== packId) return pack;
        const moving = pack.categories.find((category) => category.id === movingId);
        if (!moving) return pack;
        const without = pack.categories.filter((category) => category.id !== movingId);
        const targetIndex = without.findIndex((category) => category.id === targetId);
        if (targetIndex < 0) return pack;
        without.splice(after ? targetIndex + 1 : targetIndex, 0, moving);
        return { ...pack, categories: without };
      }),
    }));
    endDrag();
  };

  const handleDownload = () => {
    downloadBackup(library);
    notify("Backup downloaded");
  };

  const handleUpload = async (file: File) => {
    try {
      const imported = readBackupFile(await file.text());
      const merged = mergeBundle(library, imported, true);
      const first = imported.packs[0];
      setLibrary({
        ...merged.library,
        activePackId: first ? first.id : merged.library.activePackId,
      });
      setView(first ? "packs" : "gear");

      const parts = [
        imported.packs.length > 0
          ? `${imported.packs.length} ${imported.packs.length === 1 ? "pack" : "packs"}`
          : "",
        imported.gear.length > 0
          ? `${imported.gear.length} gear ${imported.gear.length === 1 ? "item" : "items"}`
          : "",
      ].filter(Boolean);
      const details = [
        merged.addedPacks > 0 ? `${merged.addedPacks} new` : "",
        merged.updatedPacks > 0 ? `${merged.updatedPacks} updated` : "",
      ].filter(Boolean);
      notify(`Restored ${parts.join(" and ")}${details.length ? ` · ${details.join(", ")}` : ""}`);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Couldn't read that backup.");
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void handleUpload(file);
  };

  return (
    <>
      <div className="app">
        <Sidebar
          packs={library.packs}
          gear={library.gear}
          activePackId={activePack?.id ?? null}
          view={view}
          unit={library.unit}
          onSelect={selectPack}
          onCreate={createPack}
          onShowPacks={() => setView("packs")}
          onShowGear={() => setView("gear")}
          onUnitChange={setUnit}
          onDownload={handleDownload}
          onUpload={() => fileInputRef.current?.click()}
        />

        <main className="main">
          <div className="main-inner">
            {view === "gear" ? (
              <GearLocker
                gear={library.gear}
                packs={library.packs}
                unit={library.unit}
                defaultActivity={activePack?.activity ?? "backpacking"}
                onAdd={addGear}
                onUpdate={updateGear}
                onDelete={requestDeleteGear}
              />
            ) : activePack ? (
              <>
                <header className="topbar">
                  <div className="topbar-title">
                    <div className="eyebrow-row">
                      <span className="eyebrow">Packing list</span>
                      <span className="eyebrow-sep" aria-hidden="true">
                        ·
                      </span>
                      <label className="activity-picker" title="Adventure type">
                        <span className="activity-dot" aria-hidden="true" />
                        <select
                          value={activePack.activity}
                          onChange={(event) => {
                            if (isActivity(event.target.value)) setPackActivity(event.target.value);
                          }}
                          aria-label="Adventure type"
                        >
                          {ACTIVITIES.map((activity) => (
                            <option key={activity.id} value={activity.id}>
                              {activity.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDownIcon size={9} />
                      </label>
                    </div>
                    <input
                      ref={titleRef}
                      className="pack-title"
                      value={activePack.name}
                      onChange={(event) => renamePack(event.target.value)}
                      onBlur={() => {
                        if (!activePack.name.trim()) renamePack("Untitled pack");
                      }}
                      aria-label="Pack name"
                      spellCheck={false}
                    />
                  </div>
                  <div className="topbar-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={openShare}
                      title="Share pack"
                      aria-label="Share pack"
                    >
                      <ShareIcon />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={duplicatePack}
                      title="Duplicate pack"
                      aria-label="Duplicate pack"
                    >
                      <CopyIcon />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={requestDeletePack}
                      title="Delete pack"
                      aria-label="Delete pack"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </header>

                <Summary totals={totals} unit={library.unit} />

                {readiness && (
                  <PackReadiness
                    readiness={readiness}
                    unit={library.unit}
                    onAddFromLocker={() => setPickerOpen(true)}
                  />
                )}

                <div className="categories">
                  {activePack.categories.map((category) => (
                    <CategoryCard
                      key={category.id}
                      category={category}
                      categories={activePack.categories}
                      gearById={gearById}
                      unit={library.unit}
                      drag={drag}
                      itemDrop={itemDrop}
                      categoryDrop={categoryDrop}
                      onRename={(name) => renameCategory(category.id, name)}
                      onDelete={() => requestDeleteCategory(category)}
                      onAddItem={(name, grams) => addItem(category.id, name, grams)}
                      onUpdateItem={(itemId, patch) => updateItem(category.id, itemId, patch)}
                      onDeleteItem={(itemId) => deleteItem(category.id, itemId)}
                      onItemDragStart={(itemId) => beginItemDrag(category.id, itemId)}
                      onItemHover={(beforeId) => hoverItem(category.id, beforeId)}
                      onItemDrop={(beforeId) => dropItem(activePack.id, category.id, beforeId)}
                      onMoveTo={(itemId, toCategoryId) =>
                        moveItem(activePack.id, category.id, toCategoryId, itemId, null)
                      }
                      onCategoryDragStart={() => beginCategoryDrag(category.id)}
                      onCategoryHover={(after) => hoverCategory(category.id, after)}
                      onCategoryDrop={() => dropCategory(activePack.id, category.id)}
                      onDragEnd={endDrag}
                      onToggleOwned={toggleGearOwned}
                    />
                  ))}
                </div>

                <button type="button" className="add-category" onClick={addCategory}>
                  <PlusIcon size={15} />
                  Add category
                </button>

                <p className="app-foot">
                  Feather saves your locker and every pack in this browser. Download a backup before
                  switching devices.
                </p>
              </>
            ) : (
              <div className="empty-state">
                <span className="empty-mark" aria-hidden="true">
                  <FeatherMark size={34} />
                </span>
                <h1>No packs yet</h1>
                <p>
                  {library.gear.length > 0
                    ? "Your gear is safe in the locker. Build a pack around your next trip."
                    : "Add your gear to the locker, then build packs around every kind of adventure."}
                </p>
                <div className="empty-actions">
                  <button type="button" className="btn primary" onClick={createPack}>
                    <PlusIcon size={15} />
                    Create a pack
                  </button>
                  <button type="button" className="btn" onClick={() => setView("gear")}>
                    Open gear locker
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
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

      {shareUrl && activePack && (
        <ShareDialog
          packName={activePack.name || "Untitled pack"}
          url={shareUrl}
          onClose={() => setShareUrl(null)}
          onCopy={() => void copyShareLink()}
        />
      )}

      {pickerOpen && activePack && (
        <LockerPicker
          pack={activePack}
          gear={library.gear}
          unit={library.unit}
          onAdd={addItemsFromLocker}
          onClose={() => setPickerOpen(false)}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={handleFileChange}
      />
    </>
  );
}
