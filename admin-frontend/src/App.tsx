import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { teal, blueGrey, grey } from "@mui/material/colors";
import { AdminBuilderPage } from "./components/AdminBuilderPage";
import { LoginPage } from "./components/LoginPage";
import { authStore } from "./lib/auth";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: teal[400]
    },
    secondary: {
      main: blueGrey[300]
    },
    background: {
      default: "#f7faf9",
      paper: "#ffffff"
    },
    text: {
      primary: "#29434e",
      secondary: grey[600]
    }
  },
  shape: {
    borderRadius: 18
  },
  typography: {
    fontFamily: '"Segoe UI", "Helvetica Neue", sans-serif',
    h4: {
      fontWeight: 700
    },
    h6: {
      fontWeight: 700
    }
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: "rgba(255,255,255,0.86)",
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
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {!authStore.getToken() ? <LoginPage onSuccess={() => window.location.reload()} /> : <AdminBuilderPage />}
    </ThemeProvider>
  );
}
