// src/components/ErrorBoundary.jsx — классовая граница ошибок React на Material UI.

import { Component } from "react";
import { Box, Button, Paper, Typography } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutlined";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Ошибка рендера (ErrorBoundary):", error, errorInfo);
  }

  render() {
    const { error } = this.state;
    const { children, fallback } = this.props;

    if (error) {
      if (typeof fallback === "function") {
        return fallback(error);
      }

      return (
        fallback || (
          <Paper
            variant="outlined"
            role="alert"
            sx={{ p: 4, textAlign: "center", my: 2 }}
          >
            <Box sx={{ color: "error.main", mb: 1 }}>
              <ErrorOutlineIcon sx={{ fontSize: 48 }} />
            </Box>
            <Typography variant="h6" gutterBottom>
              Произошла ошибка приложения
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              {error.message ?? String(error)}
            </Typography>
            <Button
              variant="contained"
              onClick={() => window.location.reload()}
            >
              Перезагрузить страницу
            </Button>
          </Paper>
        )
      );
    }

    return children;
  }
}

export default ErrorBoundary;
