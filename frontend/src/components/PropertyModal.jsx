// src/components/PropertyModal.jsx — модальное окно объекта недвижимости на MUI Dialog.

import { Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PropertyForm from "./PropertyForm";

export default function PropertyModal({
  open,
  initialItem,
  existingProperties,
  isSaving,
  onSubmit,
  onValidationError,
  onClose,
}) {
  const isEditing = initialItem !== null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pr: 1.5,
        }}
      >
        <span>
          {isEditing
            ? "Изменение объекта недвижимости"
            : "Добавление объекта недвижимости"}
        </span>
        <IconButton aria-label="Закрыть" onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {open && (
          <PropertyForm
            key={initialItem ? `edit-${initialItem.id}` : "add"}
            initialItem={initialItem}
            existingProperties={existingProperties}
            isSaving={isSaving}
            onSubmit={onSubmit}
            onValidationError={onValidationError}
            onCancel={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
