import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Switch,
  TextField,
  Typography
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import type { FormComponent, FormDefinition, FormSubmission } from "../types";

type Props = {
  form: FormDefinition;
  mode?: "list" | "new" | "edit";
  submissionId?: string | null;
  showSubmissionList?: boolean;
};

function renderField(component: FormComponent, value: string, onChange: (key: string, value: string) => void) {
  switch (component.type) {
    case "textarea":
      return <TextField fullWidth multiline minRows={4} placeholder={component.placeholder} value={value} onChange={(event) => onChange(component.key, event.target.value)} />;
    case "number":
      return <TextField fullWidth type="number" placeholder={component.placeholder} value={value} onChange={(event) => onChange(component.key, event.target.value)} inputProps={{ min: component.minValue ?? undefined, max: component.maxValue ?? undefined }} />;
    case "date":
      return <TextField fullWidth type="date" value={value} onChange={(event) => onChange(component.key, event.target.value)} />;
    case "select":
      return (
        <FormControl fullWidth>
          <Select value={value} displayEmpty onChange={(event) => onChange(component.key, String(event.target.value))}>
            <MenuItem value="">Seciniz</MenuItem>
            {component.options.map((option) => (
              <MenuItem key={option.id} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      );
    case "radio":
      return (
        <FormControl>
          <RadioGroup value={value} onChange={(event) => onChange(component.key, event.target.value)}>
            {component.options.map((option) => (
              <FormControlLabel key={option.id} value={option.value} control={<Radio />} label={option.label} />
            ))}
          </RadioGroup>
        </FormControl>
      );
    case "checkbox":
      return <FormControlLabel control={<Switch checked={value === "true"} onChange={(event) => onChange(component.key, event.target.checked ? "true" : "false")} />} label={component.label} />;
    default:
      return <TextField fullWidth placeholder={component.placeholder} value={value} onChange={(event) => onChange(component.key, event.target.value)} />;
  }
}

export function FormPreview({ form, mode = "list", submissionId = null, showSubmissionList = false }: Props) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  const [status, setStatus] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const defaultValues = useMemo(
    () =>
      Object.fromEntries(form.components.map((component) => [component.key, component.defaultValue || (component.type === "checkbox" ? "false" : "")])),
    [form]
  );

  useEffect(() => {
    setValues(defaultValues);
    setEditingId(null);
  }, [defaultValues]);

  function updateValue(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  useEffect(() => {
    if (!showSubmissionList) return;

    api
      .getSubmissions(form.slug)
      .then((items) => {
        setSubmissions(items);
        if (mode === "edit" && submissionId) {
          const target = items.find((item) => item.id === submissionId);
          if (target) {
            setValues({ ...defaultValues, ...target.values });
            setEditingId(target.id);
            setStatus("");
            return;
          }
          setStatus("Duzenlenecek kayit bulunamadi.");
        }

        if (mode === "new") {
          setValues(defaultValues);
          setEditingId(null);
          setStatus("");
          return;
        }

        setEditingId(null);
      })
      .catch(() => {
        setSubmissions([]);
        if (mode === "edit") {
          setStatus("Kayit listesi yuklenemedi.");
        }
      });
  }, [defaultValues, form.slug, mode, showSubmissionList, submissionId]);

  function goToList() {
    window.location.href = `/forms/${form.slug}`;
  }

  function handleNew() {
    window.location.href = `/forms/${form.slug}/new`;
  }

  function handleEdit(submission: FormSubmission) {
    window.location.href = `/forms/${form.slug}/edit/${submission.id}`;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!showSubmissionList) {
      setStatus("Onizleme modunda gonderim kapali.");
      return;
    }

    try {
      const saved = await api.createSubmission(form.slug, { id: editingId ?? undefined, values });
      const nextSubmissions = submissions.filter((item) => item.id !== saved.id);
      setSubmissions([saved, ...nextSubmissions]);
      window.location.href = `/forms/${form.slug}`;
    } catch {
      setStatus("Kayit kaydedilemedi.");
    }
  }

  const isEditorMode = mode === "new" || mode === "edit";

  return (
    <Stack spacing={3}>
      {!isEditorMode && (
        <Card>
          <CardContent>
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} mb={2} spacing={1.5}>
              <Box>
                <Typography variant="h6">Kayit Listesi</Typography>
                <Typography color="text.secondary">Once kayitlari gor, sonra yeni ekle veya satirdan guncelle.</Typography>
              </Box>
              <Button startIcon={<AddRoundedIcon />} variant="contained" onClick={handleNew}>
                Yeni Ekle
              </Button>
            </Stack>

            <Stack spacing={1.5}>
              {submissions.length === 0 && <Alert severity="info">Bu formda henuz kayit yok.</Alert>}
              {submissions.map((submission) => (
                <Paper key={submission.id} variant="outlined" sx={{ p: 2 }}>
                  <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "flex-start" }} spacing={2}>
                    <Box>
                      <Typography fontWeight={700}>{new Date(submission.updatedAtUtc || submission.submittedAtUtc).toLocaleString("tr-TR")}</Typography>
                      <Stack spacing={0.6} sx={{ mt: 1 }}>
                        {Object.entries(submission.values).slice(0, 4).map(([key, value]) => (
                          <Typography key={key} variant="body2" color="text.secondary">
                            <strong>{key}:</strong> {value || "-"}
                          </Typography>
                        ))}
                      </Stack>
                    </Box>
                    <Button variant="outlined" startIcon={<EditRoundedIcon />} onClick={() => handleEdit(submission)}>
                      Guncelle
                    </Button>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}

      {isEditorMode ? (
        <Card>
          <CardContent>
            <Stack component="form" spacing={3} onSubmit={handleSubmit}>
              <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={1.5}>
                <Box>
                  <Typography variant="h6">{editingId ? "Kayit Guncelle" : "Yeni Kayit"}</Typography>
                  <Typography color="text.secondary">Bu kayit icin ayri sayfada duzenleme yapiyorsun.</Typography>
                </Box>
                <Button variant="outlined" startIcon={<ArrowBackRoundedIcon />} onClick={goToList}>
                  Listeye Don
                </Button>
              </Stack>

              <Box>
                <Typography color="text.secondary">Sadece yetkili oldugun formu ve kayitlarini burada gorebilirsin.</Typography>
              </Box>

              <Grid container spacing={3}>
                {form.components.map((component) => (
                  <Grid key={component.id} size={{ xs: 12, md: Math.min(component.width, 12) }}>
                    <Box>
                      {component.type !== "checkbox" && (
                        <FormLabel sx={{ display: "block", mb: 1 }}>
                          {component.label} {component.required && "*"}
                        </FormLabel>
                      )}
                      {renderField(component, values[component.key] ?? "", updateValue)}
                      {component.helpText && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                          {component.helpText}
                        </Typography>
                      )}
                    </Box>
                  </Grid>
                ))}
              </Grid>

              <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
                <Button type="submit" variant="contained" size="large">
                  {editingId ? "Guncelle" : form.submitLabel || "Kaydet"}
                </Button>
                <Button
                  variant="outlined"
                  onClick={goToList}
                >
                  Vazgec
                </Button>
                {status && <Chip label={status} color="primary" variant="outlined" />}
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      ) : (
        <Paper sx={{ p: 3, border: "1px dashed", borderColor: "divider", bgcolor: "#fbfefd" }}>
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            Form Hazir
          </Typography>
          <Typography color="text.secondary">
            Yeni kayit icin `Yeni Ekle`, mevcut bir kayit icin satirdaki `Guncelle` butonunu kullan.
          </Typography>
        </Paper>
      )}
    </Stack>
  );
}
