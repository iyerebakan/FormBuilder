import type { CatalogItem, FormComponent, FormDefinition } from "../types";

function createId() {
  return crypto.randomUUID();
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function createEmptyForm(): FormDefinition {
  const now = new Date().toISOString();
  return {
    id: createId(),
    projectId: createId(),
    projectName: "Yeni Proje",
    name: "Yeni Form",
    slug: "yeni-form",
    description: "",
    submitLabel: "Gonder",
    authorizedUsers: [],
    authorizedGroups: [],
    createdAtUtc: now,
    updatedAtUtc: now,
    components: []
  };
}

export function createComponentFromCatalog(item: CatalogItem): FormComponent {
  return {
    id: createId(),
    type: item.type,
    key: slugify(item.defaultLabel),
    label: item.defaultLabel,
    placeholder: item.supportsPlaceholder ? "Kullaniciya gosterilecek ipucu" : "",
    helpText: "",
    required: false,
    width: 12,
    defaultValue: "",
    minLength: null,
    maxLength: null,
    minValue: null,
    maxValue: null,
    options: item.supportsOptions
      ? [
          { id: createId(), label: "Secenek 1", value: "secenek-1" },
          { id: createId(), label: "Secenek 2", value: "secenek-2" }
        ]
      : []
  };
}

export function buildSavePayload(form: FormDefinition) {
  return {
    projectId: form.projectId,
    projectName: form.projectName,
    name: form.name,
    slug: slugify(form.slug || form.name),
    description: form.description,
    submitLabel: form.submitLabel,
    authorizedUsers: form.authorizedUsers,
    authorizedGroups: form.authorizedGroups,
    components: form.components.map((component) => ({
      ...component,
      key: slugify(component.key || component.label)
    }))
  };
}
