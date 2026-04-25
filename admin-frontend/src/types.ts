export type CatalogItem = {
  type: string;
  displayName: string;
  category: string;
  description: string;
  supportsOptions: boolean;
  supportsPlaceholder: boolean;
  supportsNumericRange: boolean;
  supportsTextLength: boolean;
  defaultLabel: string;
};

export type OptionItem = {
  id: string;
  label: string;
  value: string;
};

export type FormComponent = {
  id: string;
  type: string;
  key: string;
  label: string;
  placeholder: string;
  helpText: string;
  required: boolean;
  width: number;
  defaultValue: string;
  minLength: number | null;
  maxLength: number | null;
  minValue: number | null;
  maxValue: number | null;
  options: OptionItem[];
};

export type FormDefinition = {
  id: string;
  projectId: string;
  projectName: string;
  name: string;
  slug: string;
  description: string;
  submitLabel: string;
  authorizedUsers: string[];
  authorizedGroups: string[];
  createdAtUtc: string;
  updatedAtUtc: string;
  components: FormComponent[];
};

export type LoginResponse = {
  success: boolean;
  token: string;
  username: string;
  displayName: string;
  groups: string[];
};

export type UserAccount = {
  id: string;
  username: string;
  password: string;
  displayName: string;
};

export type UserGroup = {
  id: string;
  name: string;
  description: string;
  memberUsernames: string[];
};

export type SaveFormPayload = {
  projectId: string;
  projectName: string;
  name: string;
  slug: string;
  description: string;
  submitLabel: string;
  authorizedUsers: string[];
  authorizedGroups: string[];
  components: FormComponent[];
};
