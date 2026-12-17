import { lazy, Suspense } from "react";
import type { CatalogItem, CatalogSearchContext } from "../data/catalog";
import type { Unit } from "../types";

// The catalogue is large; keep it out of the first app load.
const CatalogSearch = lazy(() =>
  import("./CatalogSearch").then((module) => ({ default: module.CatalogSearch })),
);

interface CatalogPickerProps {
  unit: Unit;
  selected: CatalogItem | null;
  context?: CatalogSearchContext;
  onSelect: (item: CatalogItem) => void;
  onClear: () => void;
}

export function CatalogPicker(props: CatalogPickerProps) {
  return (
    <Suspense
      fallback={
        <div className="catalog-loading" role="status">
          Loading catalogue…
        </div>
      }
    >
      <CatalogSearch {...props} />
    </Suspense>
  );
}
