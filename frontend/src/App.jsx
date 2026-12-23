// src/App.jsx — КОРНЕВОЙ КОМПОНЕНТ.
// Защищённые маршруты, граница ошибок ErrorBoundary, навигация и глобальный спиннер.

import { useDispatch, useSelector } from "react-redux";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { logout } from "./store/slices/authSlice";
import { selectCurrentUser, selectIsAuthenticated } from "./store/selectors";
import ErrorBoundary from "./components/ErrorBoundary";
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

function App() {
  const dispatch = useDispatch();
  const currentUser = useSelector(selectCurrentUser);

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <>
      <Nav currentUser={currentUser} onLogout={handleLogout} />

      <main className="content">
        <ErrorBoundary>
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
              element={
                currentUser ? <Navigate to="/" replace /> : <LoginPage />
              }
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
      </main>

      <LoadingOverlay />
    </>
  );
}

export default App;
