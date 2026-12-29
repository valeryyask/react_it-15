// src/components/Nav.jsx — панель навигации на MUI AppBar + встроенный useColorScheme().

import { Link as RouterLink, NavLink } from "react-router-dom";
import {
  AppBar,
  Box,
  Button,
  Chip,
  IconButton,
  Link,
  Stack,
  Toolbar,
  Tooltip,
  useColorScheme,
} from "@mui/material";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import HomeIcon from "@mui/icons-material/Home";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import LogoutIcon from "@mui/icons-material/Logout";

export default function Nav({ currentUser, onLogout }) {
  const { mode, setMode } = useColorScheme();
  const isDark = mode === "dark";

  const handleToggleTheme = () => {
    setMode(isDark ? "light" : "dark");
  };

  const themeToggle = (
    <Tooltip title={isDark ? "Светлая тема" : "Тёмная тема"}>
      <IconButton
        onClick={handleToggleTheme}
        color="inherit"
        size="small"
        aria-label={isDark ? "Включить светлую тему" : "Включить тёмную тему"}
      >
        {isDark ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
      </IconButton>
    </Tooltip>
  );

  return (
    <AppBar
      position="static"
      color="default"
      elevation={0}
      sx={{ borderBottom: 1, borderColor: "divider" }}
    >
      <Toolbar sx={{ gap: 2, flexWrap: "wrap" }}>
        {currentUser ? (
          <>
            <Link
              component={RouterLink}
              to="/"
              underline="none"
              color="text.primary"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.75,
                fontWeight: 700,
                fontSize: 17,
              }}
            >
              <HomeIcon color="primary" fontSize="small" />
              Недвижимость
            </Link>
            <Button
              component={NavLink}
              to="/"
              end
              color="inherit"
              sx={{ "&.active": { color: "primary.main", fontWeight: 700 } }}
            >
              Объекты
            </Button>
            <Button
              component={NavLink}
              to="/agents"
              color="inherit"
              sx={{ "&.active": { color: "primary.main", fontWeight: 700 } }}
            >
              Риелторы
            </Button>
            <Box sx={{ flex: 1 }} />
            <Stack direction="row" spacing={1.5} alignItems="center">
              {themeToggle}
              <Box component="span" sx={{ fontWeight: 500 }}>
                {currentUser.name}
                {currentUser.role && (
                  <Chip
                    label={currentUser.role}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ ml: 1 }}
                  />
                )}
              </Box>
              <Button
                variant="outlined"
                size="small"
                startIcon={<LogoutIcon />}
                onClick={onLogout}
              >
                Выйти
              </Button>
            </Stack>
          </>
        ) : (
          <>
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.75,
                fontWeight: 700,
                fontSize: 17,
              }}
            >
              <HomeIcon color="primary" fontSize="small" />
              Недвижимость
            </Box>
            <Box sx={{ flex: 1 }} />
            <Stack direction="row" spacing={1} alignItems="center">
              {themeToggle}
              <Button component={RouterLink} to="/login" color="inherit">
                Войти
              </Button>
              <Button
                component={RouterLink}
                to="/register"
                variant="outlined"
                size="small"
              >
                Регистрация
              </Button>
            </Stack>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}
