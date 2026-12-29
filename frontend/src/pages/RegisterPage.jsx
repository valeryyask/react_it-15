// src/pages/RegisterPage.jsx — страница регистрации на Material UI.

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  CircularProgress,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { clearAuthError, registerUser } from "../store/slices/authSlice";
import { selectAuthError, selectIsLoading } from "../store/selectors";
import ErrorMessage from "../components/ErrorMessage";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");

  const dispatch = useDispatch();
  const error = useSelector(selectAuthError);
  const loading = useSelector(selectIsLoading);
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleSubmit = (event) => {
    event.preventDefault();

    dispatch(registerUser({ login, password, name }))
      .unwrap()
      .then(() => {
        navigate("/login");
      })
      .catch(() => {});
  };

  return (
    <Box sx={{ display: "flex", justifyContent: "center", pt: 4 }}>
      <Paper elevation={2} sx={{ p: 4, width: "100%", maxWidth: 420 }}>
        <Typography variant="h5" fontWeight={600} gutterBottom>
          Регистрация
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
          Создание нового аккаунта
        </Typography>

        <form onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              label="Имя"
              size="small"
              fullWidth
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ваше имя"
              slotProps={{ htmlInput: { minLength: 2 } }}
            />
            <TextField
              label="Логин / Email"
              size="small"
              fullWidth
              required
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="Придумайте логин"
              slotProps={{ htmlInput: { minLength: 3 } }}
            />
            <TextField
              label="Пароль"
              type="password"
              size="small"
              fullWidth
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              slotProps={{ htmlInput: { minLength: 4 } }}
            />
            <ErrorMessage message={error} />
            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={loading}
              startIcon={
                loading ? <CircularProgress size={18} color="inherit" /> : null
              }
            >
              {loading ? "Создание…" : "Зарегистрироваться"}
            </Button>
          </Stack>
        </form>

        <Typography variant="body2" align="center" sx={{ mt: 2 }}>
          Уже есть аккаунт?{" "}
          <Link component={RouterLink} to="/login">
            Войти
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
}
