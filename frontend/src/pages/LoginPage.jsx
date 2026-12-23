// src/pages/LoginPage.jsx — СТРАНИЦА АВТОРИЗАЦИИ (Material UI).

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Button,
  CircularProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { clearAuthError, loginUser } from "../store/slices/authSlice";
import { selectAuthError, selectIsLoading } from "../store/selectors";
import ErrorMessage from "../components/ErrorMessage";

export default function LoginPage() {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");

  const dispatch = useDispatch();
  const error = useSelector(selectAuthError);
  const loading = useSelector(selectIsLoading);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleSubmit = (event) => {
    event.preventDefault();

    dispatch(loginUser({ login, password }))
      .unwrap()
      .then(() => {
        const redirectTo = location.state?.from ?? "/";
        navigate(redirectTo, { replace: true });
      })
      .catch(() => {});
  };

  return (
    <div className="auth-page">
      <Paper elevation={2} sx={{ p: 4, width: "100%", maxWidth: 420 }}>
        <Typography variant="h5" fontWeight={600} gutterBottom>
          Авторизация
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
          Агентство недвижимости
        </Typography>

        <form onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              label="Логин / Email"
              size="small"
              fullWidth
              required
              autoComplete="username"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="admin или user"
            />
            <TextField
              label="Пароль"
              type="password"
              size="small"
              fullWidth
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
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
              {loading ? "Вход…" : "Войти"}
            </Button>
          </Stack>
        </form>

        <Typography variant="body2" align="center" sx={{ mt: 2 }}>
          Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
        </Typography>
        <Typography
          variant="caption"
          display="block"
          align="center"
          color="text.secondary"
          sx={{ mt: 1.5 }}
        >
          Демо-аккаунты: <code>admin / admin123</code>,{" "}
          <code>user / user123</code>
        </Typography>
      </Paper>
    </div>
  );
}
