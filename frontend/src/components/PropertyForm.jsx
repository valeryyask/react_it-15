// src/components/PropertyForm.jsx — форма объекта недвижимости на Formik + Yup + HTML5 + MUI.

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
  createPropertySchema,
  formatErrorsForDialog,
  PREMIUM_PRICE_THRESHOLD,
  PROPERTY_FIELD_LABELS,
  PROPERTY_TYPES,
} from "../validation/schemas";

const EMPTY_VALUES = {
  title: "",
  type: "",
  location: "",
  area: "",
  price: "",
  description: "",
};

export default function PropertyForm({
  initialItem,
  existingProperties,
  isSaving,
  onSubmit,
  onValidationError,
  onCancel,
}) {
  const isEditing = initialItem !== null;

  const validationSchema = useMemo(
    () =>
      createPropertySchema(
        existingProperties,
        isEditing ? initialItem.id : null,
      ),
    [existingProperties, isEditing, initialItem],
  );

  const formik = useFormik({
    initialValues: isEditing
      ? {
          title: initialItem.title ?? "",
          type: initialItem.type ?? "",
          location: initialItem.location ?? "",
          area: String(initialItem.area ?? ""),
          price: String(initialItem.price ?? ""),
          description: initialItem.description ?? "",
        }
      : EMPTY_VALUES,
    enableReinitialize: true,
    validationSchema,
    onSubmit: async (values) => {
      await onSubmit({
        title: values.title.trim(),
        type: values.type.trim(),
        location: values.location.trim(),
        area: Number(values.area),
        price: Number(values.price),
        description: values.description.trim(),
      });
    },
  });

  const isPremium = Number(formik.values.price) >= PREMIUM_PRICE_THRESHOLD;
  const showError = (field) =>
    Boolean(formik.touched[field] && formik.errors[field]);
  const errorText = (field) => (showError(field) ? formik.errors[field] : "");

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    const errors = await formik.validateForm();
    formik.setTouched({
      title: true,
      type: true,
      location: true,
      area: true,
      price: true,
      description: true,
    });

    if (Object.keys(errors).length > 0) {
      onValidationError?.(formatErrorsForDialog(errors, PROPERTY_FIELD_LABELS));
      return;
    }

    await formik.submitForm();
  };

  return (
    <Box component="form" onSubmit={handleFormSubmit} noValidate sx={{ pt: 1 }}>
      <Stack spacing={2}>
        <TextField
          label="Название"
          name="title"
          size="small"
          fullWidth
          required
          value={formik.values.title}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={showError("title")}
          helperText={errorText("title")}
          slotProps={{ htmlInput: { minLength: 3, maxLength: 100 } }}
        />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
          }}
        >
          <TextField
            select
            label="Тип недвижимости"
            name="type"
            size="small"
            fullWidth
            required
            value={formik.values.type}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={showError("type")}
            helperText={errorText("type")}
            slotProps={{
              select: { native: true },
              inputLabel: { shrink: true },
            }}
          >
            <option value="">Выберите тип</option>
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </TextField>

          <TextField
            label="Локация"
            name="location"
            size="small"
            fullWidth
            required
            value={formik.values.location}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={showError("location")}
            helperText={errorText("location")}
            slotProps={{ htmlInput: { minLength: 5, maxLength: 120 } }}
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
            label="Площадь (м²)"
            name="area"
            type="number"
            size="small"
            fullWidth
            required
            value={formik.values.area}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={showError("area")}
            helperText={errorText("area")}
            slotProps={{ htmlInput: { min: 10, max: 5000, step: 1 } }}
          />

          <TextField
            label="Цена ($)"
            name="price"
            type="number"
            size="small"
            fullWidth
            required
            value={formik.values.price}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={showError("price")}
            helperText={errorText("price")}
            slotProps={{ htmlInput: { min: 10000, max: 5000000, step: 1 } }}
          />
        </Box>

        <TextField
          label={isPremium ? "Описание (обязательно)" : "Описание"}
          name="description"
          multiline
          rows={3}
          size="small"
          fullWidth
          required={isPremium}
          value={formik.values.description}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={showError("description")}
          helperText={errorText("description")}
          slotProps={{
            htmlInput: {
              minLength: isPremium ? 10 : undefined,
              maxLength: 500,
            },
          }}
        />

        <Alert severity="info">
          Бизнес-правила: цена за м² — $500–$20 000/м²; для премиум-объектов (≥
          $200 000) описание обязательно (от 10 символов); пара «название +
          локация» должна быть уникальной.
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
            {isEditing ? "Сохранить изменения" : "Добавить объект"}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
