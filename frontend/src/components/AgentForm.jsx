// src/components/AgentForm.jsx — форма риелтора на Formik + Yup + HTML5 + MUI.

import { useMemo } from "react";
import { useFormik } from "formik";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  TextField,
} from "@mui/material";
import {
  AGENT_FIELD_LABELS,
  createAgentSchema,
  formatErrorsForDialog,
} from "../validation/schemas";

const EMPTY_VALUES = {
  name: "",
  agency: "",
  city: "",
  phone: "",
  email: "",
};

export default function AgentForm({
  initialItem,
  existingAgents,
  isSaving,
  onSubmit,
  onValidationError,
  onCancel,
}) {
  const isEditing = initialItem !== null;

  const validationSchema = useMemo(
    () =>
      createAgentSchema(existingAgents, isEditing ? initialItem.id : null),
    [existingAgents, isEditing, initialItem],
  );

  const formik = useFormik({
    initialValues: isEditing
      ? {
          name: initialItem.name ?? "",
          agency: initialItem.agency ?? "",
          city: initialItem.city ?? "",
          phone: initialItem.phone ?? "",
          email: initialItem.email ?? "",
        }
      : EMPTY_VALUES,
    enableReinitialize: true,
    validationSchema,
    onSubmit: async (values) => {
      await onSubmit({
        name: values.name.trim(),
        agency: values.agency.trim(),
        city: values.city.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
      });
    },
  });

  const showError = (field) =>
    Boolean(formik.touched[field] && formik.errors[field]);
  const errorText = (field) => (showError(field) ? formik.errors[field] : "");

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    const errors = await formik.validateForm();
    formik.setTouched({
      name: true,
      agency: true,
      city: true,
      phone: true,
      email: true,
    });

    if (Object.keys(errors).length > 0) {
      onValidationError?.(formatErrorsForDialog(errors, AGENT_FIELD_LABELS));
      return;
    }

    await formik.submitForm();
  };

  return (
    <Box component="form" onSubmit={handleFormSubmit} noValidate sx={{ pt: 1 }}>
      <Stack spacing={2}>
        <TextField
          label="Имя риелтора"
          name="name"
          size="small"
          fullWidth
          required
          value={formik.values.name}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={showError("name")}
          helperText={errorText("name")}
          slotProps={{ htmlInput: { minLength: 2, maxLength: 80 } }}
        />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
          }}
        >
          <TextField
            label="Агентство / Отдел"
            name="agency"
            size="small"
            fullWidth
            required
            value={formik.values.agency}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={showError("agency")}
            helperText={errorText("agency")}
            slotProps={{ htmlInput: { minLength: 2, maxLength: 100 } }}
          />

          <TextField
            label="Город"
            name="city"
            size="small"
            fullWidth
            required
            value={formik.values.city}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={showError("city")}
            helperText={errorText("city")}
            slotProps={{ htmlInput: { minLength: 2, maxLength: 80 } }}
          />
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
          }}
        >
          <TextField
            label="Телефон"
            name="phone"
            type="tel"
            size="small"
            fullWidth
            required
            value={formik.values.phone}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={showError("phone")}
            helperText={errorText("phone")}
            slotProps={{ htmlInput: { pattern: "[+\\d\\s\\-()xX.]+" } }}
          />

          <TextField
            label="Email"
            name="email"
            type="email"
            size="small"
            fullWidth
            required
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={showError("email")}
            helperText={errorText("email")}
          />
        </Box>

        <Alert severity="info">
          Бизнес-правила: телефон содержит 7–15 цифр; email должен быть
          корректным и уникальным среди риелторов.
        </Alert>

        <Stack
          direction="row"
          spacing={1}
          justifyContent="flex-end"
          sx={{ pt: 1.5, borderTop: 1, borderColor: "divider" }}
        >
          <Button variant="outlined" onClick={onCancel} disabled={isSaving}>
            Отмена
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSaving}
            startIcon={
              isSaving ? <CircularProgress size={16} color="inherit" /> : null
            }
          >
            {isEditing ? "Сохранить изменения" : "Добавить риелтора"}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
