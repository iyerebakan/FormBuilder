import ArticleRoundedIcon from "@mui/icons-material/ArticleRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import DashboardCustomizeRoundedIcon from "@mui/icons-material/DashboardCustomizeRounded";
import FolderRoundedIcon from "@mui/icons-material/FolderRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Toolbar,
  Typography
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { authStore } from "../lib/auth";
import type { FormDefinition, FormSummary } from "../types";
import { FormPreview } from "./FormPreview";

type Props = {
  slug: string;
  mode: "list" | "new" | "edit";
  submissionId: string | null;
};

type ProjectGroup = {
  id: string;
  name: string;
  forms: FormSummary[];
};

const drawerWidth = 320;

export function PublicFormPage({ slug, mode, submissionId }: Props) {
  const [form, setForm] = useState<FormDefinition | null>(null);
  const [forms, setForms] = useState<FormSummary[]>([]);
  const [status, setStatus] = useState("Form yukleniyor...");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [machineName, setMachineName] = useState("Local Machine");
  const activeSlug = slug.trim();
  const displayName = authStore.getDisplayName();
  const username = authStore.getUsername();

  async function loadPageData() {
    setIsRefreshing(true);
    try {
      const [items, environment] = await Promise.all([api.getFormMenu(), api.getEnvironment().catch(() => null)]);
      if (environment?.machineName) {
        setMachineName(environment.machineName);
      }
        setForms(items);
        const targetSlug = activeSlug || items[0]?.slug;
        const targetProjectId = items.find((item) => item.slug === targetSlug)?.projectId ?? items[0]?.projectId ?? null;
        setSelectedProjectId(targetProjectId);

        if (!targetSlug) {
          setForm(null);
          setStatus("Bu kullaniciya atanmis yayinlanmis form yok.");
          return;
        }

        return api
          .getPublicForm(targetSlug)
          .then((response) => {
            setForm(response);
            setStatus("Form yuklendi.");
          })
          .catch(() => {
            setForm(null);
            setStatus("Form bulunamadi ya da yetkiniz yok.");
          });
    } catch {
      setForms([]);
      setForm(null);
      setStatus("Form menusu yuklenemedi.");
    } finally {
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    void loadPageData();
  }, [activeSlug]);

  const projects = useMemo<ProjectGroup[]>(
    () =>
      Object.values(
        forms.reduce<Record<string, ProjectGroup>>((acc, item) => {
          if (!acc[item.projectId]) {
            acc[item.projectId] = { id: item.projectId, name: item.projectName, forms: [] };
          }
          acc[item.projectId].forms.push(item);
          return acc;
        }, {})
      ),
    [forms]
  );

  const currentDrawerWidth = drawerOpen ? drawerWidth : 0;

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
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="h6">Form Portal</Typography>
            <Typography variant="body2" color="text.secondary" noWrap>
              Yetkili oldugun proje ve formlarla calis.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
            <Chip label={displayName || username || "user"} color="primary" variant="outlined" />
            <Chip label={machineName} variant="outlined" sx={{ bgcolor: "rgba(255,255,255,0.82)" }} />
            <Button
              variant="contained"
              color="inherit"
              startIcon={<RefreshRoundedIcon />}
              disabled={isRefreshing}
              onClick={() => void loadPageData()}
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
            overflowX: "hidden",
            boxSizing: "border-box",
            bgcolor: "#f9fcfb",
            borderRight: "1px solid rgba(148,163,184,0.18)",
            transition: "width 0.2s ease, visibility 0.2s ease",
            visibility: drawerOpen ? "visible" : "hidden"
          }
        }}
      >
        <Toolbar sx={{ minHeight: 78 }} />
        {drawerOpen && (
          <Box sx={{ p: 2.5, overflow: "auto" }}>
            <Paper sx={{ p: 2.25, bgcolor: "#f2fbfa", mb: 2.5 }}>
              <Stack direction="row" spacing={1.2} alignItems="center" mb={1}>
                <FolderRoundedIcon color="primary" />
                <Typography variant="h6">Projeler</Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Yetkili oldugun projeler ve formlar burada listelenir.
              </Typography>
            </Paper>

            <List disablePadding>
              {projects.map((project) => (
                <Box key={project.id} sx={{ mb: 1.5 }}>
                  <ListItemButton
                    selected={project.id === selectedProjectId}
                    onClick={() => setSelectedProjectId(project.id)}
                    sx={{ borderRadius: 3, bgcolor: project.id === selectedProjectId ? "#e8f7f4" : "transparent", minHeight: 52 }}
                  >
                    <ListItemIcon sx={{ minWidth: 38 }}>
                      <FolderRoundedIcon color={project.id === selectedProjectId ? "primary" : "disabled"} />
                    </ListItemIcon>
                    <ListItemText primary={project.name} secondary={`${project.forms.length} form`} primaryTypographyProps={{ fontWeight: 600 }} />
                  </ListItemButton>

                  {project.id === selectedProjectId && (
                    <List disablePadding sx={{ mt: 1, ml: 1 }}>
                      {project.forms.map((item) => (
                        <ListItemButton
                          key={item.id}
                          selected={item.slug === (form?.slug ?? activeSlug)}
                          component="a"
                          href={`/forms/${item.slug}`}
                          sx={{ borderRadius: 3, pl: 5.5 }}
                        >
                          <ListItemIcon sx={{ minWidth: 34 }}>
                            <ArticleRoundedIcon fontSize="small" color={item.slug === (form?.slug ?? activeSlug) ? "primary" : "disabled"} />
                          </ListItemIcon>
                          <ListItemText primary={item.name} secondary={item.description || item.slug} />
                        </ListItemButton>
                      ))}
                    </List>
                  )}
                </Box>
              ))}
            </List>
          </Box>
        )}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1 }}>
        <Toolbar sx={{ minHeight: 78 }} />
        <Container maxWidth={false} sx={{ py: 4, px: { xs: 2, md: 3 } }}>
          <Stack spacing={3}>
            {status && !form && <Alert severity="info">{status}</Alert>}

            {form ? (
              <>
                <Card sx={{ bgcolor: "#fbfefd" }}>
                  <CardContent>
                    <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} alignItems={{ xs: "flex-start", md: "center" }}>
                      <Chip label={form.projectName} color="primary" variant="outlined" />
                      <Box>
                        <Typography variant="h5" fontWeight={700}>
                          {form.name}
                        </Typography>
                        <Typography color="text.secondary">{form.description || "Bu form API'den canli olarak yuklenir."}</Typography>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
                <FormPreview form={form} mode={mode} submissionId={submissionId} showSubmissionList />
              </>
            ) : (
              <Paper sx={{ p: 4 }}>
                <Typography variant="h6">Form bulunamadi</Typography>
                <Typography color="text.secondary">Gecerli bir form secimi yapildiginda render ekrani burada acilacak.</Typography>
              </Paper>
            )}
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
