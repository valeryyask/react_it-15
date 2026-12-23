// src/components/Nav.jsx — панель навигации на Material UI AppBar.

import { Link, NavLink } from "react-router-dom";
import { AppBar, Box, Button, Chip, Stack, Toolbar } from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import LogoutIcon from "@mui/icons-material/Logout";

export default function Nav({ currentUser, onLogout }) {
  return (
    <AppBar
      position="static"
      color="default"
      elevation={0}
      sx={{
        backgroundColor: "#f8fafc",
        borderBottom: "1px solid #e5e7eb",
      }}
    >
      <Toolbar sx={{ gap: 2, flexWrap: "wrap", py: 0.5 }}>
        {currentUser ? (
          <>
            <Link to="/" className="nav-brand">
              <HomeIcon color="primary" fontSize="small" />
              <span>Недвижимость</span>
            </Link>
            <NavLink to="/" end className="nav-link">
              Объекты
            </NavLink>
            <NavLink to="/agents" className="nav-link">
              Риелторы
            </NavLink>
            <Box sx={{ flex: 1 }} />
            <Stack direction="row" spacing={1.5} alignItems="center">
              <span className="nav-user">
                {currentUser.name}
                {currentUser.role ? (
                  <Chip
                    label={currentUser.role}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ ml: 1 }}
                  />
                ) : null}
              </span>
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
            <span className="nav-brand">
              <HomeIcon color="primary" fontSize="small" />
              <span>Недвижимость</span>
            </span>
            <Box sx={{ flex: 1 }} />
            <Stack direction="row" spacing={2}>
              <Link to="/login" className="nav-link">
                Войти
              </Link>
              <Link to="/register" className="nav-link">
                Регистрация
              </Link>
            </Stack>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}
