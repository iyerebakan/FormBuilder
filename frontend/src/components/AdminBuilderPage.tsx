import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { authStore } from "../lib/auth";
import { buildSavePayload, createComponentFromCatalog, createEmptyForm } from "../lib/builders";
import type { CatalogItem, FormDefinition } from "../types";
import { ComponentEditor } from "./ComponentEditor";
import { ComponentPalette } from "./ComponentPalette";
import { FormCanvas } from "./FormCanvas";
import { ShellHeader } from "./ShellHeader";

export function AdminBuilderPage() {
  const [forms, setForms] = useState<FormDefinition[]>([]);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [draft, setDraft] = useState<FormDefinition>(createEmptyForm);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [status, setStatus] = useState("Yukleniyor...");
  const username = authStore.getUsername();

  useEffect(() => {
    Promise.all([api.getAdminForms(), api.getCatalog()])
      .then(([formList, catalogList]) => {
        setForms(formList);
        setCatalog(catalogList);

        if (formList.length > 0) {
          setSelectedFormId(formList[0].id);
          setDraft(formList[0]);
          setSelectedComponentId(formList[0].components[0]?.id ?? null);
          setStatus("Admin panel hazir.");
        } else {
          setStatus("Yeni bir form olusturun.");
        }
      })
      .catch((error) => {
        setStatus(error instanceof Error ? error.message : "Veriler yuklenemedi.");
      });
  }, []);

  const selectedComponent = useMemo(
    () => draft.components.find((component) => component.id === selectedComponentId) ?? null,
    [draft.components, selectedComponentId]
  );

  function patchDraft(patch: Partial<FormDefinition>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function selectForm(id: string) {
    const found = forms.find((form) => form.id === id);
    if (!found) {
      return;
    }

    setSelectedFormId(id);
    setDraft(found);
    setSelectedComponentId(found.components[0]?.id ?? null);
    setStatus(`'${found.name}' duzenleniyor.`);
  }

  function addComponent(item: CatalogItem) {
    const component = createComponentFromCatalog(item);
    setDraft((current) => ({ ...current, components: [...current.components, component] }));
    setSelectedComponentId(component.id);
    setStatus(`${item.displayName} eklendi.`);
  }

  async function saveForm() {
    const payload = buildSavePayload(draft);
    const exists = forms.some((form) => form.id === draft.id);

    try {
      const saved = exists ? await api.updateForm(draft.id, payload) : await api.createForm(payload);
      const nextForms = exists ? forms.map((form) => (form.id === saved.id ? saved : form)) : [...forms, saved];
      setForms(nextForms);
      setDraft(saved);
      setSelectedFormId(saved.id);
      setStatus(`Form kaydedildi. Render: /forms/${saved.slug}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Kayit sirasinda hata olustu.");
    }
  }

  async function deleteCurrentForm() {
    if (!selectedFormId) {
      return;
    }

    try {
      await api.deleteForm(selectedFormId);
      const remaining = forms.filter((form) => form.id !== selectedFormId);
      setForms(remaining);
      const next = remaining[0] ?? createEmptyForm();
      setDraft(next);
      setSelectedFormId(remaining[0]?.id ?? null);
      setSelectedComponentId(next.components[0]?.id ?? null);
      setStatus("Form silindi.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Silme islemi basarisiz oldu.");
    }
  }

  return (
    <div className="admin-shell">
      <ShellHeader
        title="Admin Form Builder"
        description=".NET API form semasini yonetir; bu ekran sadece yonetim panelidir."
        actions={
          <>
            <span className="user-chip">{username || "admin"}</span>
            <a className="secondary-button link-button" href={`/forms/${draft.slug || "musteri-talep-formu"}`}>
              Public Render Ac
            </a>
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                authStore.clear();
                window.location.href = "/login";
              }}
            >
              Cikis
            </button>
          </>
        }
      />

      <div className="admin-layout">
        <aside className="sidebar">
          <div className="panel-section">
            <div className="section-title">Kayitli Formlar</div>
            <div className="form-list">
              {forms.map((form) => (
                <button
                  key={form.id}
                  type="button"
                  className={`form-chip ${form.id === selectedFormId ? "active" : ""}`}
                  onClick={() => selectForm(form.id)}
                >
                  <strong>{form.name}</strong>
                  <span>{form.slug}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="secondary-button full-width"
              onClick={() => {
                const form = createEmptyForm();
                setDraft(form);
                setSelectedFormId(null);
                setSelectedComponentId(null);
                setStatus("Yeni form taslagi hazir.");
              }}
            >
              Yeni Form
            </button>
          </div>

          <ComponentPalette catalog={catalog} onAdd={addComponent} />
        </aside>

        <main className="workspace">
          <section className="editor-pane">
            <div className="toolbar">
              <div>
                <span className="eyebrow">Schema Editor</span>
                <h2>Backend Form Tanimi</h2>
              </div>
              <div className="toolbar-actions">
                <button type="button" className="secondary-button" onClick={deleteCurrentForm}>
                  Formu Sil
                </button>
                <button type="button" className="primary-button" onClick={saveForm}>
                  Kaydet
                </button>
              </div>
            </div>

            <div className="panel-section">
              <div className="section-title">Form Metadata</div>
              <div className="inline-grid">
                <label>
                  Form Adi
                  <input value={draft.name} onChange={(event) => patchDraft({ name: event.target.value })} />
                </label>
                <label>
                  Slug
                  <input value={draft.slug} onChange={(event) => patchDraft({ slug: event.target.value })} />
                </label>
              </div>
              <label>
                Aciklama
                <textarea
                  value={draft.description}
                  rows={3}
                  onChange={(event) => patchDraft({ description: event.target.value })}
                />
              </label>
              <label>
                Gonder Butonu Metni
                <input value={draft.submitLabel} onChange={(event) => patchDraft({ submitLabel: event.target.value })} />
              </label>
            </div>

            <div className="panel-section">
              <div className="section-title">Field Canvas</div>
              <FormCanvas
                components={draft.components}
                selectedId={selectedComponentId}
                onSelect={setSelectedComponentId}
              />
            </div>

            <ComponentEditor
              component={selectedComponent}
              catalog={catalog}
              onChange={(component) =>
                setDraft((current) => ({
                  ...current,
                  components: current.components.map((item) => (item.id === component.id ? component : item))
                }))
              }
              onDelete={(id) => {
                setDraft((current) => ({
                  ...current,
                  components: current.components.filter((component) => component.id !== id)
                }));
                setSelectedComponentId(null);
              }}
            />

            <p className="status-line">{status}</p>
          </section>

          <section className="preview-pane">
            <div className="preview-note panel-section">
              <span className="section-title">Mimari Not</span>
              <h3>Render ekranini artik ayri rota uzerinden aciyoruz.</h3>
              <p>
                Bu admin ekraninda sadece semayi duzenliyorsunuz. Kullanicilarin gorecegi form, API'den slug ile
                okunup <code>/forms/{draft.slug || "ornek-form"}</code> sayfasinda render ediliyor.
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
