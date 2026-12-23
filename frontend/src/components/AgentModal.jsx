// src/components/AgentModal.jsx — модальное окно риелтора на Material UI Dialog.

import { Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AgentForm from "./AgentForm";

export default function AgentModal({
  open,
  initialItem,
  existingAgents,
  rules,
  rulesSource,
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
          {isEditing ? "Изменение данных риелтора" : "Добавление риелтора"}
        </span>
        <IconButton aria-label="Закрыть" onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {open && (
          <AgentForm
            key={initialItem ? `edit-${initialItem.id}` : "add"}
            initialItem={initialItem}
            existingAgents={existingAgents}
            rules={rules}
            rulesSource={rulesSource}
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
