// src/App.jsx — КОРНЕВОЙ КОМПОНЕНТ.
// Защита маршрутов, react-error-boundary, навигация и MUI Backdrop загрузки.

import { useDispatch, useSelector } from "react-redux";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import { Box, Button, Paper, Typography } from "@mui/material";
import ErrorOutlinedIcon from "@mui/icons-material/ErrorOutlined";
import { logout } from "./store/slices/authSlice";
import { selectCurrentUser, selectIsAuthenticated } from "./store/selectors";
import Nav from "./components/Nav";
import LoadingOverlay from "./components/LoadingOverlay";
import HomePage from "./pages/HomePage";
import AgentsPage from "./pages/AgentsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

function ProtectedRoute({ children }) {
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}

function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <Paper variant="outlined" role="alert" sx={{ p: 4, textAlign: "center" }}>
      <ErrorOutlinedIcon color="error" sx={{ fontSize: 48, mb: 1 }} />
      <Typography variant="h6" gutterBottom>
        Произошла ошибка приложения
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {error?.message ?? String(error)}
      </Typography>
      <Button variant="contained" onClick={resetErrorBoundary}>
        Попробовать снова
      </Button>
    </Paper>
  );
}

function App() {
  const dispatch = useDispatch();
  const currentUser = useSelector(selectCurrentUser);

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <Box
      sx={{
        maxWidth: 1200,
        mx: "auto",
        minHeight: "100svh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.paper",
        borderInline: 1,
        borderColor: "divider",
      }}
    >
      <Nav currentUser={currentUser} onLogout={handleLogout} />

      <Box component="main" sx={{ flex: 1, p: { xs: 2, sm: 3 } }}>
        <ErrorBoundary FallbackComponent={ErrorFallback}>
          <Routes>
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/agents"
              element={
                <ProtectedRoute>
                  <AgentsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/login"
              element={currentUser ? <Navigate to="/" replace /> : <LoginPage />}
            />

            <Route
              path="/register"
              element={
                currentUser ? <Navigate to="/" replace /> : <RegisterPage />
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ErrorBoundary>
      </Box>

      <LoadingOverlay />
    </Box>
  );
}

export default App;
