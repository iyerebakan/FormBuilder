import type { CatalogItem } from "../types";

type Props = {
  catalog: CatalogItem[];
  onAdd: (item: CatalogItem) => void;
};

export function ComponentPalette({ catalog, onAdd }: Props) {
  return (
    <div className="panel-section">
      <div className="section-title">Component Katalogu</div>
      <div className="palette-list">
        {catalog.map((item) => (
          <button key={item.type} type="button" className="palette-item" onClick={() => onAdd(item)}>
            <strong>{item.displayName}</strong>
            <span>{item.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
