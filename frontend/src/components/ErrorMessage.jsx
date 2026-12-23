// src/components/ErrorMessage.jsx — блок с текстом ошибки на Material UI Alert.

import { Alert } from "@mui/material";

export default function ErrorMessage({ message }) {
  if (!message) return null;

  return (
    <Alert severity="error" sx={{ mb: 2 }}>
      {message}
    </Alert>
  );
}
