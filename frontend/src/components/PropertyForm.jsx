// src/components/PropertyForm.jsx — форма объекта недвижимости
// на базе Material UI TextField + Formik + HTML5 Constraint Validation API + бизнес-правил.

import { useRef } from "react";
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
  collectPropertyHtml5Errors,
  formatValidationErrors,
  PROPERTY_FIELD_LABELS,
  validatePropertyForm,
} from "../utils/propertyValidator";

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
  rules,
  rulesSource,
  isSaving,
  onSubmit,
  onValidationError,
  onCancel,
}) {
  const formRef = useRef(null);
  const isEditing = initialItem !== null;

  const initialValues = isEditing
    ? {
        title: initialItem.title ?? "",
        type: initialItem.type ?? "",
        location: initialItem.location ?? "",
        area: String(initialItem.area ?? ""),
        price: String(initialItem.price ?? ""),
        description: initialItem.description ?? "",
      }
    : EMPTY_VALUES;

  const formik = useFormik({
    initialValues,
    enableReinitialize: true,
    validateOnChange: true,
    validateOnBlur: true,
    validate: (values) =>
      validatePropertyForm(values, {
        rules,
        existingProperties,
        editId: isEditing ? initialItem.id : null,
      }),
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

  const priceNum = Number(formik.values.price);
  const areaNum = Number(formik.values.area);
  const isPremium =
    formik.values.price !== "" &&
    Number.isFinite(priceNum) &&
    priceNum >= rules.premiumPriceThreshold;
  const pricePerSqm =
    Number.isFinite(priceNum) && Number.isFinite(areaNum) && areaNum > 0
      ? Math.round(priceNum / areaNum)
      : null;

  const showError = (field) =>
    Boolean(formik.touched[field] && formik.errors[field]);
  const errorText = (field) => (showError(field) ? formik.errors[field] : "");

  const handleFormSubmit = async (event) => {
    event.preventDefault();

    const touchedAll = {
      title: true,
      type: true,
      location: true,
      area: true,
      price: true,
      description: true,
    };

    const html5Errors = collectPropertyHtml5Errors(formRef.current, rules);
    const formikErrors = await formik.validateForm();
    const mergedErrors = { ...html5Errors, ...formikErrors };

    formik.setTouched(touchedAll, false);

    if (Object.keys(mergedErrors).length > 0) {
      formik.setErrors(mergedErrors);
      onValidationError?.(
        formatValidationErrors(mergedErrors, PROPERTY_FIELD_LABELS),
      );
      return;
    }

    await formik.submitForm();
  };

  return (
    <form
      ref={formRef}
      className="modal-form"
      onSubmit={handleFormSubmit}
      noValidate
    >
      <TextField
        label="Название"
        name="title"
        size="small"
        fullWidth
        required
        value={formik.values.title}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        placeholder="Например: Квартира в центре"
        error={showError("title")}
        helperText={errorText("title")}
        slotProps={{
          htmlInput: {
            minLength: rules.titleMinLength,
            maxLength: rules.titleMaxLength,
          },
        }}
        className={showError("title") ? "mui-field-error" : ""}
      />

      <Box className="form-row-2">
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
          className={showError("type") ? "mui-field-error" : ""}
        >
          <option value="">Выберите тип</option>
          {rules.propertyTypes.map((type) => (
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
          placeholder="Москва, Пресненский р-н"
          error={showError("location")}
          helperText={errorText("location")}
          slotProps={{
            htmlInput: {
              minLength: rules.locationMinLength,
              maxLength: rules.locationMaxLength,
            },
          }}
          className={showError("location") ? "mui-field-error" : ""}
        />
      </Box>

      <Box className="form-row-2">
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
          placeholder={`${rules.areaMin}–${rules.areaMax}`}
          error={showError("area")}
          helperText={errorText("area")}
          slotProps={{
            htmlInput: {
              min: rules.areaMin,
              max: rules.areaMax,
              step: 1,
            },
          }}
          className={showError("area") ? "mui-field-error" : ""}
        />

        <TextField
          label={
            pricePerSqm !== null
              ? `Цена ($) · ~$${pricePerSqm.toLocaleString()}/м²`
              : "Цена ($)"
          }
          name="price"
          type="number"
          size="small"
          fullWidth
          required
          value={formik.values.price}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder={`${rules.priceMin}–${rules.priceMax}`}
          error={showError("price")}
          helperText={errorText("price")}
          slotProps={{
            htmlInput: {
              min: rules.priceMin,
              max: rules.priceMax,
              step: 1,
            },
          }}
          className={showError("price") ? "mui-field-error" : ""}
        />
      </Box>

      <TextField
        label={isPremium ? "Описание (обязательно)" : "Описание (необязательно)"}
        name="description"
        multiline
        rows={3}
        size="small"
        fullWidth
        required={isPremium}
        value={formik.values.description}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        placeholder={
          isPremium
            ? `Для премиум-объектов (≥ $${rules.premiumPriceThreshold.toLocaleString()}) обязательно минимум ${rules.descriptionMinLengthWhenPremium} симв.`
            : "Краткое описание объекта"
        }
        error={showError("description")}
        helperText={errorText("description")}
        slotProps={{
          htmlInput: {
            minLength: isPremium
              ? rules.descriptionMinLengthWhenPremium
              : undefined,
            maxLength: rules.descriptionMaxLength,
          },
        }}
        className={showError("description") ? "mui-field-error" : ""}
      />

      <Alert severity="info" sx={{ fontSize: 13 }}>
        <strong>
          Правила проверки (
          {rulesSource === "service" ? "загружены с сервиса" : "по умолчанию"}):
        </strong>{" "}
        название {rules.titleMinLength}–{rules.titleMaxLength} симв. (без слов:{" "}
        {rules.forbiddenWords.join(", ")}); площадь {rules.areaMin}–
        {rules.areaMax} м²; цена ${rules.priceMin.toLocaleString()}–$
        {rules.priceMax.toLocaleString()} ($
        {rules.pricePerSqmMin.toLocaleString()}–$
        {rules.pricePerSqmMax.toLocaleString()}/м²); для объектов ≥ $
        {rules.premiumPriceThreshold.toLocaleString()} описание обязательно (от{" "}
        {rules.descriptionMinLengthWhenPremium} симв.).
      </Alert>

      <Stack
        direction="row"
        spacing={1}
        justifyContent="flex-end"
        sx={{ pt: 1.5, borderTop: "1px solid #e5e7eb" }}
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
    </form>
  );
}
