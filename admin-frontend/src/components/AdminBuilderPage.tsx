import AddCircleOutlineRoundedIcon from "@mui/icons-material/AddCircleOutlineRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import DashboardCustomizeRoundedIcon from "@mui/icons-material/DashboardCustomizeRounded";
import ExpandLessRoundedIcon from "@mui/icons-material/ExpandLessRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import FolderRoundedIcon from "@mui/icons-material/FolderRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import ViewSidebarRoundedIcon from "@mui/icons-material/ViewSidebarRounded";
import {
  Alert,
  Autocomplete,
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Collapse,
  Container,
  Divider,
  Drawer,
  Grid,
  IconButton,
  InputLabel,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  Toolbar,
  Typography
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { api } from "../lib/api";
import { authStore } from "../lib/auth";
import { buildSavePayload, createComponentFromCatalog, createEmptyForm } from "../lib/builders";
import type { CatalogItem, FormComponent, FormDefinition, UserAccount, UserGroup } from "../types";

type ProjectGroup = {
  id: string;
  name: string;
  forms: FormDefinition[];
};

type AdminView = "projects" | "designer" | "users" | "groups";

const drawerWidth = 304;

export function AdminBuilderPage() {
  const [forms, setForms] = useState<FormDefinition[]>([]);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [draft, setDraft] = useState<FormDefinition>(createEmptyForm);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [status, setStatus] = useState("Yukleniyor...");
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [groups, setGroups] = useState<UserGroup[]>([]);
  const [menuView, setMenuView] = useState<AdminView>("projects");
  const [usersMenuOpen, setUsersMenuOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [machineName, setMachineName] = useState("Local Machine");
  const [newUser, setNewUser] = useState({ username: "", password: "123456", displayName: "" });
  const [newGroup, setNewGroup] = useState({ name: "", description: "", memberUsernames: [] as string[] });
  const username = authStore.getUsername();
  const displayName = authStore.getDisplayName();

  async function loadAdminData() {
    setIsRefreshing(true);
    try {
      const [formList, catalogList, userList, groupList, environment] = await Promise.all([
        api.getAdminForms(),
        api.getCatalog(),
        api.getUsers(),
        api.getGroups(),
        api.getEnvironment().catch(() => null)
      ]);
        setForms(formList);
        setCatalog(catalogList);
        setUsers(userList);
        setGroups(groupList);
        if (environment?.machineName) {
          setMachineName(environment.machineName);
        }
        if (formList.length > 0) {
          const first = formList[0];
          setSelectedProjectId(first.projectId);
          setSelectedFormId(first.id);
          setDraft(first);
          setSelectedComponentId(first.components[0]?.id ?? null);
          setStatus("Admin panel hazir.");
        } else {
          const empty = createEmptyForm();
          setDraft(empty);
          setSelectedProjectId(empty.projectId);
          setStatus("Yeni bir proje ya da form olusturabilirsin.");
        }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Veriler yuklenemedi.");
    } finally {
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    void loadAdminData();
  }, []);

  const projects = useMemo<ProjectGroup[]>(
    () =>
      Object.values(
        forms.reduce<Record<string, ProjectGroup>>((acc, form) => {
          if (!acc[form.projectId]) {
            acc[form.projectId] = { id: form.projectId, name: form.projectName, forms: [] };
          }
          acc[form.projectId].forms.push(form);
          return acc;
        }, {})
      ).sort((left, right) => left.name.localeCompare(right.name)),
    [forms]
  );

  const selectedComponent = useMemo(
    () => draft.components.find((component) => component.id === selectedComponentId) ?? null,
    [draft.components, selectedComponentId]
  );
  const currentDrawerWidth = drawerOpen ? drawerWidth : 0;

  function patchDraft(patch: Partial<FormDefinition>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function selectProject(projectId: string) {
    const project = projects.find((item) => item.id === projectId);
    setSelectedProjectId(projectId);
    if (project?.forms.length) {
      const firstForm = project.forms[0];
      setSelectedFormId(firstForm.id);
      setDraft(firstForm);
      setSelectedComponentId(firstForm.components[0]?.id ?? null);
    }
    setMenuView("projects");
    setStatus(`${project?.name ?? "Proje"} acildi.`);
  }

  function openDesignerForForm(formId: string) {
    const found = forms.find((form) => form.id === formId);
    if (!found) return;
    setSelectedFormId(found.id);
    setSelectedProjectId(found.projectId);
    setDraft(found);
    setSelectedComponentId(found.components[0]?.id ?? null);
    setMenuView("designer");
    setStatus(`'${found.name}' tasarimi acildi.`);
  }

  function addComponent(item: CatalogItem) {
    const component = createComponentFromCatalog(item);
    setDraft((current) => ({ ...current, components: [...current.components, component] }));
    setSelectedComponentId(component.id);
    setStatus(`${item.displayName} eklendi.`);
  }

  function createFormInCurrentProject() {
    const project = projects.find((item) => item.id === selectedProjectId);
    const next = {
      ...createEmptyForm(),
      projectId: project?.id ?? crypto.randomUUID(),
      projectName: project?.name ?? "Yeni Proje"
    };
    setDraft(next);
    setSelectedFormId(null);
    setSelectedProjectId(next.projectId);
    setSelectedComponentId(null);
    setMenuView("designer");
    setStatus("Yeni form taslagi hazir.");
  }

  function createProjectDraft() {
    const form = createEmptyForm();
    setDraft(form);
    setSelectedFormId(null);
    setSelectedProjectId(form.projectId);
    setSelectedComponentId(null);
    setMenuView("designer");
    setStatus("Yeni proje ve yeni form taslagi hazir.");
  }

  async function saveForm() {
    const payload = buildSavePayload(draft);
    const exists = forms.some((form) => form.id === draft.id);

    try {
      const saved = exists ? await api.updateForm(draft.id, payload) : await api.createForm(payload);
      const nextForms = exists ? forms.map((form) => (form.id === saved.id ? saved : form)) : [...forms, saved];
      setForms(nextForms);
      setDraft(saved);
      setSelectedProjectId(saved.projectId);
      setSelectedFormId(saved.id);
      setMenuView("designer");
      setStatus(`Form kaydedildi. Proje: ${saved.projectName}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Kayit sirasinda hata olustu.");
    }
  }

  async function deleteCurrentForm() {
    if (!selectedFormId) return;

    try {
      await api.deleteForm(selectedFormId);
      const remaining = forms.filter((form) => form.id !== selectedFormId);
      setForms(remaining);

      const nextProject = remaining.find((form) => form.projectId === selectedProjectId) ?? remaining[0] ?? null;
      setSelectedFormId(nextProject?.id ?? null);
      setSelectedProjectId(nextProject?.projectId ?? null);
      setDraft(nextProject ?? createEmptyForm());
      setSelectedComponentId(nextProject?.components[0]?.id ?? null);
      setMenuView("projects");
      setStatus("Form silindi.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Silme islemi basarisiz oldu.");
    }
  }

  async function handleCreateUser() {
    if (!newUser.username || !newUser.displayName) return;
    const saved = await api.createUser(newUser);
    setUsers((current) => [...current, saved].sort((left, right) => left.displayName.localeCompare(right.displayName)));
    setNewUser({ username: "", password: "123456", displayName: "" });
    setStatus(`${saved.displayName} kullanicisi eklendi.`);
  }

  async function handleCreateGroup() {
    if (!newGroup.name) return;
    const saved = await api.createGroup(newGroup);
    setGroups((current) => [...current, saved].sort((left, right) => left.name.localeCompare(right.name)));
    setNewGroup({ name: "", description: "", memberUsernames: [] });
    setStatus(`${saved.name} grubu eklendi.`);
  }

  async function handleUpdateGroup(group: UserGroup) {
    const saved = await api.updateGroup(group.id, group);
    setGroups((current) => current.map((item) => (item.id === saved.id ? saved : item)));
    setStatus(`${saved.name} grubu guncellendi.`);
  }

  function renderContent() {
    if (menuView === "users") {
      return (
        <UsersManagementView
          users={users}
          newUser={newUser}
          setNewUser={setNewUser}
          onCreateUser={handleCreateUser}
        />
      );
    }

    if (menuView === "groups") {
      return (
        <GroupsManagementView
          groups={groups}
          setGroups={setGroups}
          newGroup={newGroup}
          setNewGroup={setNewGroup}
          users={users}
          onCreateGroup={handleCreateGroup}
          onUpdateGroup={handleUpdateGroup}
        />
      );
    }

    if (menuView === "designer") {
      return (
        <FormDesignerView
          draft={draft}
          selectedComponentId={selectedComponentId}
          selectedComponent={selectedComponent}
          catalog={catalog}
          onPatchDraft={patchDraft}
          onSelectComponent={setSelectedComponentId}
          onAddComponent={addComponent}
          onDeleteForm={deleteCurrentForm}
          onSaveForm={saveForm}
          onUpdateComponents={(updater) =>
            setDraft((current) => ({
              ...current,
              components: updater(current.components)
            }))
          }
          onDeleteComponent={(id) => {
            setDraft((current) => ({
              ...current,
              components: current.components.filter((component) => component.id !== id)
            }));
            setSelectedComponentId(null);
          }}
          groups={groups}
          users={users}
        />
      );
    }

    return (
      <ProjectsView
        projects={projects}
        selectedProjectId={selectedProjectId}
        onSelectProject={selectProject}
        onCreateProject={createProjectDraft}
        onCreateForm={createFormInCurrentProject}
        onOpenDesigner={openDesignerForForm}
      />
    );
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: `calc(100% - ${currentDrawerWidth}px)`,
          ml: `${currentDrawerWidth}px`,
          borderBottom: "1px solid rgba(148,163,184,0.12)",
          transition: "width 0.2s ease, margin 0.2s ease"
        }}
      >
        <Toolbar sx={{ minHeight: 78 }}>
          <IconButton color="primary" onClick={() => setDrawerOpen((current) => !current)} sx={{ mr: 1 }}>
            {drawerOpen ? <ChevronLeftRoundedIcon /> : <MenuRoundedIcon />}
          </IconButton>
          <DashboardCustomizeRoundedIcon sx={{ mr: 1.5, color: "primary.main" }} />
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6">Admin Form Studio</Typography>
            <Typography variant="body2" color="text.secondary">
              Kullanici, grup, proje ve form yonetimini daha rahat bir akista ilerlet.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
            <Chip label={displayName || username || "admin"} color="primary" variant="outlined" />
            <Chip label={machineName} variant="outlined" sx={{ bgcolor: "rgba(255,255,255,0.82)" }} />
            <Button
              variant="contained"
              color="inherit"
              startIcon={<RefreshRoundedIcon />}
              disabled={isRefreshing}
              onClick={() => void loadAdminData()}
              sx={{ bgcolor: "rgba(255,255,255,0.92)", color: "text.primary", "&:hover": { bgcolor: "#ffffff" } }}
            >
              Session Yenile
            </Button>
            <Button
              variant="contained"
              startIcon={<LogoutRoundedIcon />}
              onClick={() => {
                authStore.clear();
                window.location.reload();
              }}
              sx={{ bgcolor: "#ffffff", color: "text.primary", "&:hover": { bgcolor: "#f7faf9" } }}
            >
              Logout
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: currentDrawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: currentDrawerWidth,
            boxSizing: "border-box",
            bgcolor: "#f7fbfb",
            borderRight: "1px solid rgba(148,163,184,0.18)",
            overflowX: "hidden",
            transition: "width 0.2s ease, visibility 0.2s ease",
            visibility: drawerOpen ? "visible" : "hidden"
          }
        }}
      >
        <Toolbar sx={{ minHeight: 78 }} />
        {drawerOpen && (
          <Box sx={{ p: 2.5, overflow: "auto" }}>
            <Stack spacing={2.5}>
              <Paper sx={{ p: 2.25, bgcolor: "#eef9f7" }}>
                <Stack direction="row" spacing={1.4} alignItems="center">
                  <Avatar sx={{ bgcolor: "primary.main", width: 44, height: 44 }}>
                    <DashboardCustomizeRoundedIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">Yonetim Menusu</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Menuyu gorevlere gore ayirdik.
                    </Typography>
                  </Box>
                </Stack>
              </Paper>

              <List disablePadding>
                <ListItemButton selected={menuView === "projects"} onClick={() => setMenuView("projects")} sx={{ borderRadius: 3 }}>
                  <ListItemIcon sx={{ minWidth: 38 }}>
                    <FolderRoundedIcon color={menuView === "projects" ? "primary" : "disabled"} />
                  </ListItemIcon>
                  <ListItemText primary="Projects" secondary="Projeler ve formlar" />
                </ListItemButton>

                <ListItemButton onClick={() => setUsersMenuOpen((current) => !current)} sx={{ borderRadius: 3, mt: 1 }}>
                  <ListItemIcon sx={{ minWidth: 38 }}>
                    <PeopleAltRoundedIcon color={menuView === "users" || menuView === "groups" ? "primary" : "disabled"} />
                  </ListItemIcon>
                  <ListItemText primary="Users" secondary="Kullanici ve grup yonetimi" />
                  {usersMenuOpen ? <ExpandLessRoundedIcon /> : <ExpandMoreRoundedIcon />}
                </ListItemButton>

                <Collapse in={usersMenuOpen} timeout="auto" unmountOnExit>
                  <List disablePadding sx={{ mt: 0.5 }}>
                    <ListItemButton selected={menuView === "users"} onClick={() => setMenuView("users")} sx={{ borderRadius: 3, pl: 6 }}>
                      <ListItemIcon sx={{ minWidth: 34 }}>
                        <PeopleAltRoundedIcon fontSize="small" color={menuView === "users" ? "primary" : "disabled"} />
                      </ListItemIcon>
                      <ListItemText primary="User" />
                    </ListItemButton>

                    <ListItemButton selected={menuView === "groups"} onClick={() => setMenuView("groups")} sx={{ borderRadius: 3, pl: 6 }}>
                      <ListItemIcon sx={{ minWidth: 34 }}>
                        <GroupRoundedIcon fontSize="small" color={menuView === "groups" ? "primary" : "disabled"} />
                      </ListItemIcon>
                      <ListItemText primary="UserGroup" />
                    </ListItemButton>
                  </List>
                </Collapse>
              </List>

              <Paper variant="outlined" sx={{ p: 2.25, bgcolor: "#ffffffcc" }}>
                <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                  Hizli Ozet
                </Typography>
                <Stack spacing={1.2}>
                  <SummaryRow label="Toplam Proje" value={String(projects.length)} />
                  <SummaryRow label="Toplam Form" value={String(forms.length)} />
                  <SummaryRow label="Kullanici" value={String(users.length)} />
                  <SummaryRow label="UserGroup" value={String(groups.length)} />
                </Stack>
              </Paper>
            </Stack>
          </Box>
        )}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1 }}>
        <Toolbar sx={{ minHeight: 78 }} />
        <Container maxWidth={false} sx={{ py: 4, px: { xs: 2, md: 3.5 } }}>
          <Stack spacing={3}>
            {status && <Alert severity="info">{status}</Alert>}
            {renderContent()}
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}

type ProjectsViewProps = {
  projects: ProjectGroup[];
  selectedProjectId: string | null;
  onSelectProject: (projectId: string) => void;
  onCreateProject: () => void;
  onCreateForm: () => void;
  onOpenDesigner: (formId: string) => void;
};

function ProjectsView({ projects, selectedProjectId, onSelectProject, onCreateProject, onCreateForm, onOpenDesigner }: ProjectsViewProps) {
  const selectedProject = projects.find((project) => project.id === selectedProjectId) ?? projects[0] ?? null;

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
            <Box>
              <Typography variant="h5" gutterBottom>
                Projeler
              </Typography>
              <Typography color="text.secondary">
                Once projeyi sec, sonra ilgili forma gir ve tasarimi ayri ekranda yonet.
              </Typography>
            </Box>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <Button variant="outlined" onClick={onCreateProject}>
                Yeni Proje
              </Button>
              <Button variant="contained" startIcon={<AddCircleOutlineRoundedIcon />} onClick={onCreateForm}>
                Yeni Form
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Proje Listesi
              </Typography>
              <Stack spacing={1.5}>
                {projects.map((project) => (
                  <Paper
                    key={project.id}
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderColor: project.id === selectedProjectId ? "primary.main" : "divider",
                      bgcolor: project.id === selectedProjectId ? "#eef8f6" : "#fff"
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.5}>
                      <Box>
                        <Typography fontWeight={700}>{project.name}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {project.forms.length} form bagli
                        </Typography>
                      </Box>
                      <Button size="small" onClick={() => onSelectProject(project.id)}>
                        Ac
                      </Button>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                <Box>
                  <Typography variant="h6">{selectedProject?.name ?? "Proje secilmedi"}</Typography>
                  <Typography color="text.secondary">
                    {selectedProject ? "Bu projeye bagli formlar asagida listelenir." : "Soldan bir proje secerek devam et."}
                  </Typography>
                </Box>
                {selectedProject && <Chip label={`${selectedProject.forms.length} form`} color="primary" variant="outlined" />}
              </Stack>

              <Stack spacing={1.5}>
                {selectedProject?.forms.map((form) => (
                  <Paper key={form.id} variant="outlined" sx={{ p: 2.2 }}>
                    <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
                      <Box>
                        <Typography fontWeight={700}>{form.name}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {form.slug} slug'i ile public tarafta render edilir.
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          <Chip size="small" label={`${form.components.length} component`} />
                          <Chip size="small" label={`${form.authorizedUsers.length} user`} />
                          <Chip size="small" label={`${form.authorizedGroups.length} group`} />
                        </Stack>
                      </Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Button variant="outlined" endIcon={<ArrowForwardRoundedIcon />} onClick={() => onOpenDesigner(form.id)}>
                          Forma Git
                        </Button>
                      </Stack>
                    </Stack>
                  </Paper>
                ))}

                {!selectedProject?.forms.length && (
                  <Paper variant="outlined" sx={{ p: 3, borderStyle: "dashed", textAlign: "center", color: "text.secondary" }}>
                    Bu proje altinda henuz form yok.
                  </Paper>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}

type FormDesignerViewProps = {
  draft: FormDefinition;
  selectedComponentId: string | null;
  selectedComponent: FormComponent | null;
  catalog: CatalogItem[];
  users: UserAccount[];
  groups: UserGroup[];
  onPatchDraft: (patch: Partial<FormDefinition>) => void;
  onSelectComponent: (componentId: string | null) => void;
  onAddComponent: (item: CatalogItem) => void;
  onSaveForm: () => void;
  onDeleteForm: () => void;
  onUpdateComponents: (updater: (components: FormComponent[]) => FormComponent[]) => void;
  onDeleteComponent: (id: string) => void;
};

function FormDesignerView({
  draft,
  selectedComponentId,
  selectedComponent,
  catalog,
  users,
  groups,
  onPatchDraft,
  onSelectComponent,
  onAddComponent,
  onSaveForm,
  onDeleteForm,
  onUpdateComponents,
  onDeleteComponent
}: FormDesignerViewProps) {
  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, xl: 7 }}>
        <Stack spacing={3}>
          <Card>
            <CardContent>
              <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2} mb={2}>
                <Box>
                  <Typography variant="h5">Form Tasarimi</Typography>
                  <Typography color="text.secondary">
                    Proje bilgisi, yetki ve form metadata ayarlarini burada yonet.
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  <Button variant="outlined" color="error" onClick={onDeleteForm}>
                    Formu Sil
                  </Button>
                  <Button variant="contained" startIcon={<SaveRoundedIcon />} onClick={onSaveForm}>
                    Kaydet
                  </Button>
                </Stack>
              </Stack>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField fullWidth label="Proje Adi" value={draft.projectName} onChange={(event) => onPatchDraft({ projectName: event.target.value })} />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField fullWidth label="Proje Id" value={draft.projectId} slotProps={{ input: { readOnly: true } }} />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField fullWidth label="Form Adi" value={draft.name} onChange={(event) => onPatchDraft({ name: event.target.value })} />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField fullWidth label="Slug" value={draft.slug} onChange={(event) => onPatchDraft({ slug: event.target.value })} />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    multiline
                    minRows={3}
                    label="Aciklama"
                    value={draft.description}
                    onChange={(event) => onPatchDraft({ description: event.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Gonder Butonu Metni"
                    value={draft.submitLabel}
                    onChange={(event) => onPatchDraft({ submitLabel: event.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Yetkili Kullanicilar"
                    helperText={`Ornek: ${users.slice(0, 3).map((item) => item.username).join(", ")}`}
                    value={draft.authorizedUsers.join(", ")}
                    onChange={(event) =>
                      onPatchDraft({
                        authorizedUsers: event.target.value
                          .split(",")
                          .map((item) => item.trim())
                          .filter(Boolean)
                      })
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Yetkili Gruplar"
                    helperText={`Ornek: ${groups.slice(0, 3).map((item) => item.name).join(", ")}`}
                    value={draft.authorizedGroups.join(", ")}
                    onChange={(event) =>
                      onPatchDraft({
                        authorizedGroups: event.target.value
                          .split(",")
                          .map((item) => item.trim())
                          .filter(Boolean)
                      })
                    }
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Stack direction="row" spacing={1.2} alignItems="center" mb={2}>
                <ViewSidebarRoundedIcon color="primary" />
                <Box>
                  <Typography variant="h6">Form Canvas</Typography>
                  <Typography color="text.secondary">Bilesenleri secip sag panelden detaylarini guncelle.</Typography>
                </Box>
              </Stack>

              <Grid container spacing={2}>
                {draft.components.length === 0 && (
                  <Grid size={{ xs: 12 }}>
                    <Paper variant="outlined" sx={{ p: 3, borderStyle: "dashed", textAlign: "center", color: "text.secondary" }}>
                      Henuz component yok. Sagdaki katalogdan ekleme yap.
                    </Paper>
                  </Grid>
                )}

                {draft.components.map((component) => (
                  <Grid key={component.id} size={{ xs: 12, md: Math.min(component.width, 12) }}>
                    <Paper
                      variant={selectedComponentId === component.id ? "elevation" : "outlined"}
                      sx={{
                        p: 2,
                        cursor: "pointer",
                        bgcolor: selectedComponentId === component.id ? "#eef9f7" : "#fff",
                        borderColor: selectedComponentId === component.id ? "primary.main" : "divider"
                      }}
                      onClick={() => onSelectComponent(component.id)}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                        <Box>
                          <Typography fontWeight={700}>{component.label}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {component.type} | {component.key}
                          </Typography>
                        </Box>
                        <Chip size="small" label={component.required ? "Zorunlu" : "Opsiyonel"} color={component.required ? "primary" : "default"} />
                      </Stack>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Stack>
      </Grid>

      <Grid size={{ xs: 12, xl: 5 }}>
        <Stack spacing={3}>
          <Card sx={{ bgcolor: "#fcfffd" }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Component Katalogu
              </Typography>
              <Stack spacing={1.2}>
                {catalog.map((item) => (
                  <Button key={item.type} variant="outlined" sx={{ justifyContent: "flex-start", py: 1.3 }} onClick={() => onAddComponent(item)}>
                    <Box textAlign="left">
                      <Typography fontWeight={700}>{item.displayName}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.description}
                      </Typography>
                    </Box>
                  </Button>
                ))}
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Component Ozellikleri
              </Typography>
              {!selectedComponent && <Typography color="text.secondary">Ozelliklerini gormek icin formdan bir component sec.</Typography>}
              {selectedComponent && (
                <ComponentFields
                  component={selectedComponent}
                  catalog={catalog}
                  onChange={(component) =>
                    onUpdateComponents((components) => components.map((item) => (item.id === component.id ? component : item)))
                  }
                  onDelete={onDeleteComponent}
                />
              )}
            </CardContent>
          </Card>
        </Stack>
      </Grid>
    </Grid>
  );
}

type UsersManagementViewProps = {
  users: UserAccount[];
  newUser: { username: string; password: string; displayName: string };
  setNewUser: Dispatch<SetStateAction<{ username: string; password: string; displayName: string }>>;
  onCreateUser: () => void | Promise<void>;
};

function UsersManagementView({ users, newUser, setNewUser, onCreateUser }: UsersManagementViewProps) {
  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, lg: 5 }}>
        <Card>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              User
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Yeni kullaniciyi ayri bir yuzeyde ekle, sonra gerekirse gruplara bagla.
            </Typography>
            <Stack spacing={2}>
              <TextField label="Username" value={newUser.username} onChange={(event) => setNewUser((current) => ({ ...current, username: event.target.value }))} fullWidth />
              <TextField label="Display Name" value={newUser.displayName} onChange={(event) => setNewUser((current) => ({ ...current, displayName: event.target.value }))} fullWidth />
              <TextField label="Password" value={newUser.password} onChange={(event) => setNewUser((current) => ({ ...current, password: event.target.value }))} fullWidth />
              <Button variant="contained" onClick={() => void onCreateUser()}>
                User Ekle
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, lg: 7 }}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Kullanici Listesi
            </Typography>
            <Stack spacing={1.5}>
              {users.map((user) => (
                <Paper key={user.id} variant="outlined" sx={{ p: 2 }}>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Avatar sx={{ bgcolor: "#dff4ef", color: "primary.dark" }}>{user.displayName.slice(0, 1).toUpperCase()}</Avatar>
                    <Box>
                      <Typography fontWeight={700}>{user.displayName}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {user.username}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}

type GroupsManagementViewProps = {
  groups: UserGroup[];
  setGroups: Dispatch<SetStateAction<UserGroup[]>>;
  newGroup: { name: string; description: string; memberUsernames: string[] };
  setNewGroup: Dispatch<SetStateAction<{ name: string; description: string; memberUsernames: string[] }>>;
  users: UserAccount[];
  onCreateGroup: () => void | Promise<void>;
  onUpdateGroup: (group: UserGroup) => void | Promise<void>;
};

function GroupsManagementView({
  groups,
  setGroups,
  newGroup,
  setNewGroup,
  users,
  onCreateGroup,
  onUpdateGroup
}: GroupsManagementViewProps) {
  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, lg: 5 }}>
        <Card>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              UserGroup
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Grubu burada tanimla; sonra asagidaki listeden uyelerini guncelle.
            </Typography>
            <Stack spacing={2}>
              <TextField label="Group Name" value={newGroup.name} onChange={(event) => setNewGroup((current) => ({ ...current, name: event.target.value }))} fullWidth />
              <TextField label="Description" value={newGroup.description} onChange={(event) => setNewGroup((current) => ({ ...current, description: event.target.value }))} fullWidth />
              <Autocomplete
                multiple
                options={users}
                getOptionLabel={(option) => `${option.displayName} (${option.username})`}
                value={users.filter((user) => newGroup.memberUsernames.includes(user.username))}
                onChange={(_, selectedUsers) =>
                  setNewGroup((current) => ({
                    ...current,
                    memberUsernames: selectedUsers.map((user) => user.username)
                  }))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Members"
                    helperText="User secerek gruba ekle."
                  />
                )}
              />
              <Button variant="contained" onClick={() => void onCreateGroup()}>
                UserGroup Ekle
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, lg: 7 }}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Grup Listesi
            </Typography>
            <Stack spacing={1.5}>
              {groups.map((group) => (
                <Paper key={group.id} variant="outlined" sx={{ p: 2 }}>
                  <Stack spacing={1.5}>
                    <Box>
                      <Typography fontWeight={700}>{group.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {group.description}
                      </Typography>
                    </Box>

                    <Autocomplete
                      multiple
                      options={users}
                      getOptionLabel={(option) => `${option.displayName} (${option.username})`}
                      value={users.filter((user) => group.memberUsernames.includes(user.username))}
                      onChange={(_, selectedUsers) =>
                        setGroups((current) =>
                          current.map((item) =>
                            item.id === group.id
                              ? {
                                  ...item,
                                  memberUsernames: selectedUsers.map((user) => user.username)
                                }
                              : item
                          )
                        )
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Uyeler"
                          helperText="Combobox uzerinden user sec."
                        />
                      )}
                    />

                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        {group.memberUsernames.map((member) => (
                          <Chip key={`${group.id}-${member}`} size="small" label={member} />
                        ))}
                      </Stack>
                      <Button variant="outlined" onClick={() => void onUpdateGroup(group)}>
                        Uyeligi Kaydet
                      </Button>
                    </Stack>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center">
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Chip size="small" label={value} color="primary" variant="outlined" />
    </Stack>
  );
}

type ComponentFieldsProps = {
  component: FormComponent;
  catalog: CatalogItem[];
  onChange: (component: FormComponent) => void;
  onDelete: (id: string) => void;
};

function ComponentFields({ component, catalog, onChange, onDelete }: ComponentFieldsProps) {
  const meta = catalog.find((item) => item.type === component.type);
  const update = <K extends keyof FormComponent>(key: K, value: FormComponent[K]) => onChange({ ...component, [key]: value });

  return (
    <Stack spacing={2}>
      <TextField label="Etiket" value={component.label} onChange={(event) => update("label", event.target.value)} fullWidth />
      <TextField label="Field Key" value={component.key} onChange={(event) => update("key", event.target.value)} fullWidth />

      {meta?.supportsPlaceholder && (
        <TextField label="Placeholder" value={component.placeholder} onChange={(event) => update("placeholder", event.target.value)} fullWidth />
      )}

      <TextField label="Yardim Metni" value={component.helpText} onChange={(event) => update("helpText", event.target.value)} fullWidth />

      <Box>
        <InputLabel sx={{ mb: 1 }}>Grid Genisligi</InputLabel>
        <Select fullWidth value={component.width} onChange={(event) => update("width", Number(event.target.value))}>
          {Array.from({ length: 12 }, (_, index) => index + 1).map((width) => (
            <MenuItem key={width} value={width}>
              {width} / 12 kolon
            </MenuItem>
          ))}
        </Select>
      </Box>

      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography>Zorunlu alan</Typography>
        <Switch checked={component.required} onChange={(event) => update("required", event.target.checked)} />
      </Stack>

      {meta?.supportsTextLength && (
        <Grid container spacing={2}>
          <Grid size={{ xs: 6 }}>
            <TextField
              type="number"
              label="Min Length"
              value={component.minLength ?? ""}
              onChange={(event) => update("minLength", event.target.value ? Number(event.target.value) : null)}
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 6 }}>
            <TextField
              type="number"
              label="Max Length"
              value={component.maxLength ?? ""}
              onChange={(event) => update("maxLength", event.target.value ? Number(event.target.value) : null)}
              fullWidth
            />
          </Grid>
        </Grid>
      )}

      {meta?.supportsNumericRange && (
        <Grid container spacing={2}>
          <Grid size={{ xs: 6 }}>
            <TextField
              type="number"
              label="Min Value"
              value={component.minValue ?? ""}
              onChange={(event) => update("minValue", event.target.value ? Number(event.target.value) : null)}
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 6 }}>
            <TextField
              type="number"
              label="Max Value"
              value={component.maxValue ?? ""}
              onChange={(event) => update("maxValue", event.target.value ? Number(event.target.value) : null)}
              fullWidth
            />
          </Grid>
        </Grid>
      )}

      {meta?.supportsOptions && (
        <Stack spacing={1.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography fontWeight={700}>Secenekler</Typography>
            <Button
              size="small"
              onClick={() =>
                update("options", [...component.options, { id: crypto.randomUUID(), label: "Yeni Secenek", value: "yeni-secenek" }])
              }
            >
              Secenek Ekle
            </Button>
          </Stack>

          {component.options.map((option) => (
            <Grid container spacing={1.2} key={option.id}>
              <Grid size={{ xs: 5 }}>
                <TextField
                  label="Label"
                  value={option.label}
                  onChange={(event) =>
                    update(
                      "options",
                      component.options.map((item) => (item.id === option.id ? { ...item, label: event.target.value } : item))
                    )
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 5 }}>
                <TextField
                  label="Value"
                  value={option.value}
                  onChange={(event) =>
                    update(
                      "options",
                      component.options.map((item) => (item.id === option.id ? { ...item, value: event.target.value } : item))
                    )
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 2 }}>
                <Button color="error" fullWidth sx={{ height: "100%" }} onClick={() => update("options", component.options.filter((item) => item.id !== option.id))}>
                  Sil
                </Button>
              </Grid>
            </Grid>
          ))}
        </Stack>
      )}

      <Divider />
      <Button color="error" variant="outlined" onClick={() => onDelete(component.id)}>
        Component'i Kaldir
      </Button>
    </Stack>
  );
}
