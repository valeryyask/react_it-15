// src/components/ValidationDialog.jsx — диалоговое окно ошибок на MUI Dialog + List.

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItem,
  ListItemText,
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
      sx={{ zIndex: (theme) => theme.zIndex.modal + 50 }}
    >
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <WarningAmberIcon color="error" />
        <span>{title}</span>
      </DialogTitle>
      <DialogContent dividers>
        {errors.length === 1 && !errors[0].label ? (
          <Typography>{errors[0].message}</Typography>
        ) : (
          <List dense disablePadding>
            {errors.map((err, index) => (
              <ListItem key={`${err.field ?? "error"}-${index}`} disableGutters>
                <ListItemText
                  primary={
                    <>
                      {err.label && <strong>{err.label}: </strong>}
                      {err.message}
                    </>
                  }
                />
              </ListItem>
            ))}
          </List>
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
