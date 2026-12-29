// src/main.jsx — ТОЧКА ВХОДА приложения.
// Используются только готовые библиотеки: Redux, React Router, MUI (со встроенным colorSchemes).

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { ruRU } from "@mui/material/locale";
import { ruRU as dataGridRuRU } from "@mui/x-data-grid/locales";
import { store } from "./store/store";
import "./index.css";
import App from "./App.jsx";

const theme = createTheme(
  {
    colorSchemes: {
      light: {
        palette: {
          primary: { main: "#2563eb" },
        },
      },
      dark: {
        palette: {
          primary: { main: "#60a5fa" },
        },
      },
    },
    shape: {
      borderRadius: 8,
    },
    typography: {
      fontFamily:
        'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      button: {
        textTransform: "none",
        fontWeight: 500,
      },
    },
  },
  ruRU,
  dataGridRuRU,
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme} defaultMode="light">
        <CssBaseline />
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
