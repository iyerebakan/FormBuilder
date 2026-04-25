import type { CatalogItem, FormComponent } from "../types";

type Props = {
  component: FormComponent | null;
  catalog: CatalogItem[];
  onChange: (component: FormComponent) => void;
  onDelete: (id: string) => void;
};

export function ComponentEditor({ component, catalog, onChange, onDelete }: Props) {
  if (!component) {
    return (
      <div className="panel-section">
        <div className="section-title">Ozellikler</div>
        <p className="muted">Canvas'ten bir component secin.</p>
      </div>
    );
  }

  const meta = catalog.find((item) => item.type === component.type);

  const update = <K extends keyof FormComponent>(key: K, value: FormComponent[K]) => {
    onChange({ ...component, [key]: value });
  };

  return (
    <div className="panel-section">
      <div className="section-title">Component Ozellikleri</div>

      <label>
        Etiket
        <input value={component.label} onChange={(event) => update("label", event.target.value)} />
      </label>

      <label>
        Field Key
        <input value={component.key} onChange={(event) => update("key", event.target.value)} />
      </label>

      {meta?.supportsPlaceholder && (
        <label>
          Placeholder
          <input value={component.placeholder} onChange={(event) => update("placeholder", event.target.value)} />
        </label>
      )}

      <label>
        Yardim Metni
        <input value={component.helpText} onChange={(event) => update("helpText", event.target.value)} />
      </label>

      <label>
        Grid Genisligi
        <input
          type="range"
          min={1}
          max={12}
          value={component.width}
          onChange={(event) => update("width", Number(event.target.value))}
        />
        <small>{component.width} / 12 kolon</small>
      </label>

      <label className="checkbox-line">
        <input
          type="checkbox"
          checked={component.required}
          onChange={(event) => update("required", event.target.checked)}
        />
        Zorunlu alan
      </label>

      {meta?.supportsTextLength && (
        <div className="inline-grid">
          <label>
            Min Length
            <input
              type="number"
              value={component.minLength ?? ""}
              onChange={(event) => update("minLength", event.target.value ? Number(event.target.value) : null)}
            />
          </label>
          <label>
            Max Length
            <input
              type="number"
              value={component.maxLength ?? ""}
              onChange={(event) => update("maxLength", event.target.value ? Number(event.target.value) : null)}
            />
          </label>
        </div>
      )}

      {meta?.supportsNumericRange && (
        <div className="inline-grid">
          <label>
            Min Value
            <input
              type="number"
              value={component.minValue ?? ""}
              onChange={(event) => update("minValue", event.target.value ? Number(event.target.value) : null)}
            />
          </label>
          <label>
            Max Value
            <input
              type="number"
              value={component.maxValue ?? ""}
              onChange={(event) => update("maxValue", event.target.value ? Number(event.target.value) : null)}
            />
          </label>
        </div>
      )}

      {meta?.supportsOptions && (
        <div>
          <div className="options-header">
            <strong>Secenekler</strong>
            <button
              type="button"
              className="secondary-button"
              onClick={() =>
                update("options", [
                  ...component.options,
                  { id: crypto.randomUUID(), label: "Yeni Secenek", value: "yeni-secenek" }
                ])
              }
            >
              Secenek Ekle
            </button>
          </div>

          <div className="option-list">
            {component.options.map((option) => (
              <div key={option.id} className="option-row">
                <input
                  value={option.label}
                  onChange={(event) =>
                    update(
                      "options",
                      component.options.map((item) =>
                        item.id === option.id ? { ...item, label: event.target.value } : item
                      )
                    )
                  }
                />
                <input
                  value={option.value}
                  onChange={(event) =>
                    update(
                      "options",
                      component.options.map((item) =>
                        item.id === option.id ? { ...item, value: event.target.value } : item
                      )
                    )
                  }
                />
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => update("options", component.options.filter((item) => item.id !== option.id))}
                >
                  Sil
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <button type="button" className="danger-button" onClick={() => onDelete(component.id)}>
        Component'i Kaldir
      </button>
    </div>
  );
}
