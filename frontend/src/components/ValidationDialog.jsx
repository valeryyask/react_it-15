// src/components/ValidationDialog.jsx — диалоговое окно ошибок валидации на Material UI.

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

export default function ValidationDialog({
  open,
  title = "Проверьте введённые данные",
  errors = [],
  onClose,
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      sx={{ zIndex: 1500 }}
    >
      <DialogTitle className="validation-dialog-title">
        <WarningAmberIcon color="error" />
        <span>{title}</span>
      </DialogTitle>
      <DialogContent dividers>
        {errors.length === 1 && !errors[0].label ? (
          <Typography>{errors[0].message}</Typography>
        ) : (
          <ul className="validation-dialog-list">
            {errors.map((err, index) => (
              <li key={`${err.field ?? "error"}-${index}`}>
                {err.label ? <strong>{err.label}: </strong> : null}
                <span>{err.message}</span>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
      <DialogActions>
        <Button variant="contained" onClick={onClose}>
          Понятно
        </Button>
      </DialogActions>
    </Dialog>
  );
}
