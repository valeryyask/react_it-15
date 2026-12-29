// src/components/AsyncContent.jsx — обёртка для асинхронной загрузки на MUI.

import { Alert, Box, Button, CircularProgress } from "@mui/material";

export default function AsyncContent({ status, error, onRetry, children }) {
  if (status === "failed") {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        {onRetry && (
          <Button variant="outlined" onClick={onRetry}>
            Повторить загрузку
          </Button>
        )}
      </Box>
    );
  }

  if (status !== "succeeded") {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return children;
}
