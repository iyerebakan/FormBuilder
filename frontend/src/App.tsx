import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { teal, blueGrey, grey } from "@mui/material/colors";
import "./styles.css";
import { LoginPage } from "./components/LoginPage";
import { PublicFormPage } from "./components/PublicFormPage";
import { authStore } from "./lib/auth";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: teal[400] },
    secondary: { main: blueGrey[300] },
    background: {
      default: "#f7faf9",
      paper: "#ffffff"
    },
    text: {
      primary: "#29434e",
      secondary: grey[600]
    }
  },
  shape: { borderRadius: 18 },
  typography: {
    fontFamily: '"Segoe UI", "Helvetica Neue", sans-serif',
    h6: {
      fontWeight: 700
    }
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: "rgba(255,255,255,0.9)",
          color: "#29434e",
          backdropFilter: "blur(12px)",
          boxShadow: "0 6px 24px rgba(125, 152, 173, 0.12)"
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: "0 10px 30px rgba(148, 163, 184, 0.12)"
        }
      }
    }
  }
});

export default function App() {
  const path = window.location.pathname;
  const parts = path.split("/").filter(Boolean);
  const slug = parts[0] === "forms" ? (parts[1] ?? "").trim() : "";
  const mode = parts[2] === "new" ? "new" : parts[2] === "edit" ? "edit" : "list";
  const submissionId = parts[2] === "edit" ? (parts[3] ?? "").trim() : null;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {!authStore.getToken() ? (
        <LoginPage onSuccess={() => window.location.reload()} />
      ) : (
        <PublicFormPage slug={slug} mode={mode} submissionId={submissionId} />
      )}
    </ThemeProvider>
  );
}
