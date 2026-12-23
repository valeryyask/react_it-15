// src/components/AgentForm.jsx — форма риелтора
// на базе Material UI TextField + Formik + HTML5-валидация + бизнес-правила.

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
  AGENT_FIELD_LABELS,
  collectAgentHtml5Errors,
  validateAgentForm,
} from "../utils/agentValidator";
import { formatValidationErrors } from "../utils/propertyValidator";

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
        name: initialItem.name ?? "",
        agency: initialItem.agency ?? "",
        city: initialItem.city ?? "",
        phone: initialItem.phone ?? "",
        email: initialItem.email ?? "",
      }
    : EMPTY_VALUES;

  const formik = useFormik({
    initialValues,
    enableReinitialize: true,
    validateOnChange: true,
    validateOnBlur: true,
    validate: (values) =>
      validateAgentForm(values, {
        rules,
        existingAgents,
        editId: isEditing ? initialItem.id : null,
      }),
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

    const touchedAll = {
      name: true,
      agency: true,
      city: true,
      phone: true,
      email: true,
    };

    const html5Errors = collectAgentHtml5Errors(formRef.current);
    const formikErrors = await formik.validateForm();
    const mergedErrors = { ...html5Errors, ...formikErrors };

    formik.setTouched(touchedAll, false);

    if (Object.keys(mergedErrors).length > 0) {
      formik.setErrors(mergedErrors);
      onValidationError?.(
        formatValidationErrors(mergedErrors, AGENT_FIELD_LABELS),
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
        label="Имя риелтора"
        name="name"
        size="small"
        fullWidth
        required
        value={formik.values.name}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        placeholder="Например: Анна Смирнова"
        error={showError("name")}
        helperText={errorText("name")}
        slotProps={{
          htmlInput: {
            minLength: rules.agentNameMinLength,
            maxLength: rules.agentNameMaxLength,
          },
        }}
        className={showError("name") ? "mui-field-error" : ""}
      />

      <Box className="form-row-2">
        <TextField
          label="Агентство / Отдел"
          name="agency"
          size="small"
          fullWidth
          required
          value={formik.values.agency}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder="Например: ДомИнвест"
          error={showError("agency")}
          helperText={errorText("agency")}
          slotProps={{
            htmlInput: {
              minLength: rules.agentAgencyMinLength,
              maxLength: rules.agentAgencyMaxLength,
            },
          }}
          className={showError("agency") ? "mui-field-error" : ""}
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
          placeholder="Москва"
          error={showError("city")}
          helperText={errorText("city")}
          slotProps={{
            htmlInput: {
              minLength: rules.agentCityMinLength,
              maxLength: rules.agentCityMaxLength,
            },
          }}
          className={showError("city") ? "mui-field-error" : ""}
        />
      </Box>

      <Box className="form-row-2">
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
          placeholder="+7 (999) 123-45-67"
          error={showError("phone")}
          helperText={errorText("phone")}
          slotProps={{
            htmlInput: {
              pattern: "[+\\d\\s\\-()xX.]+",
            },
          }}
          className={showError("phone") ? "mui-field-error" : ""}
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
          placeholder="agent@agency.ru"
          error={showError("email")}
          helperText={errorText("email")}
          className={showError("email") ? "mui-field-error" : ""}
        />
      </Box>

      <Alert severity="info" sx={{ fontSize: 13 }}>
        <strong>
          Правила проверки (
          {rulesSource === "service" ? "загружены с сервиса" : "по умолчанию"}):
        </strong>{" "}
        телефон содержит от {rules.agentPhoneMinDigits} до{" "}
        {rules.agentPhoneMaxDigits} цифр; email должен быть корректным и
        уникальным среди риелторов.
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
          {isEditing ? "Сохранить изменения" : "Добавить риелтора"}
        </Button>
      </Stack>
    </form>
  );
}
