import LockOpenRoundedIcon from "@mui/icons-material/LockOpenRounded";
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import { useState } from "react";
import { api } from "../lib/api";
import { authStore } from "../lib/auth";

type Props = {
  onSuccess: () => void;
};

export function LoginPage({ onSuccess }: Props) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("123456");
  const [status, setStatus] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const response = await api.login(username, password);
      authStore.save(response.token, response.username, response.displayName, response.groups);
      setStatus("");
      onSuccess();
    } catch {
      setStatus("Kullanici adi veya sifre hatali.");
    }
  }

  return (
    <Box sx={{ minHeight: "100vh", background: "linear-gradient(180deg, #f8fffe 0%, #eef6f5 100%)", py: 10 }}>
      <Container maxWidth="sm">
        <Paper sx={{ p: 5 }}>
          <Stack spacing={3}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: "16px",
                  bgcolor: "primary.main",
                  color: "white",
                  display: "grid",
                  placeItems: "center"
                }}
              >
                <LockOpenRoundedIcon />
              </Box>
              <Box>
                <Typography variant="h4">Admin Studio</Typography>
                <Typography color="text.secondary">Formlari proje bazinda yonetmek icin giris yapin.</Typography>
              </Box>
            </Stack>

            <form onSubmit={handleSubmit}>
              <Stack spacing={2.5}>
                <TextField label="Kullanici Adi" value={username} onChange={(event) => setUsername(event.target.value)} fullWidth />
                <TextField label="Sifre" type="password" value={password} onChange={(event) => setPassword(event.target.value)} fullWidth />
                <Button type="submit" variant="contained" size="large">
                  Giris Yap
                </Button>
                {status && <Alert severity="error">{status}</Alert>}
                <Alert severity="info">Demo hesap: admin / 123456</Alert>
              </Stack>
            </form>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
