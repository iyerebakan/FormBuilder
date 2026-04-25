import type { FormComponent } from "../types";

type Props = {
  components: FormComponent[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function FormCanvas({ components, selectedId, onSelect }: Props) {
  if (components.length === 0) {
    return (
      <div className="empty-state">
        <p>Form bosta. Soldaki katalogdan bir component secerek baslayin.</p>
      </div>
    );
  }

  return (
    <div className="canvas-grid">
      {components.map((component) => (
        <button
          key={component.id}
          type="button"
          className={`canvas-card ${selectedId === component.id ? "active" : ""}`}
          style={{ gridColumn: `span ${component.width}` }}
          onClick={() => onSelect(component.id)}
        >
          <div className="canvas-card__header">
            <strong>{component.label}</strong>
            <span>{component.type}</span>
          </div>
          <div className="canvas-card__meta">
            <span>key: {component.key}</span>
            <span>{component.required ? "zorunlu" : "opsiyonel"}</span>
          </div>
        </button>
      ))}
    </div>
  );
}
