// src/main.jsx — ТОЧКА ВХОДА приложения.
// Подключает Redux store, React Router, Material UI (русская локаль) и глобальные обработчики ошибок.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { ruRU } from "@mui/material/locale";
import { store } from "./store/store";
import "./index.css";
import App from "./App.jsx";

const theme = createTheme(
  {
    palette: {
      primary: {
        main: "#2563eb",
      },
      background: {
        default: "#f3f4f6",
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
);

function handleGlobalError(event) {
  console.error("Непойманная ошибка:", event.error ?? event.message ?? event);
}

window.addEventListener("error", handleGlobalError);

window.addEventListener("unhandledrejection", (event) => {
  console.error("Непойманный промис:", event.reason);
  event.preventDefault();
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
