const TOKEN_KEY = "formbuilder.admin.token";
const USERNAME_KEY = "formbuilder.admin.username";
const DISPLAY_NAME_KEY = "formbuilder.admin.displayName";
const GROUPS_KEY = "formbuilder.admin.groups";

export const authStore = {
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },
  getUsername() {
    return localStorage.getItem(USERNAME_KEY) ?? "";
  },
  getDisplayName() {
    return localStorage.getItem(DISPLAY_NAME_KEY) ?? "";
  },
  getGroups() {
    const raw = localStorage.getItem(GROUPS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  },
  save(token: string, username: string, displayName: string, groups: string[]) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USERNAME_KEY, username);
    localStorage.setItem(DISPLAY_NAME_KEY, displayName);
    localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    localStorage.removeItem(DISPLAY_NAME_KEY);
    localStorage.removeItem(GROUPS_KEY);
  }
};
