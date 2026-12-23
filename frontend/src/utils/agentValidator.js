// src/utils/agentValidator.js — ВАЛИДАТОР риелторов (HTML5 + Formik + бизнес-правила).

import { DEFAULT_VALIDATION_RULES } from "../services/validationService";

export const AGENT_FIELD_LABELS = {
  name: "Имя риелтора",
  agency: "Агентство / Отдел",
  city: "Город",
  phone: "Телефон",
  email: "Email",
};

const HAS_LETTER_REGEX = /[a-zA-Zа-яА-ЯёЁ]/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_REGEX = /^[+\d\s\-()xX.]+$/;

export function collectAgentHtml5Errors(formElement) {
  const errors = {};
  if (!formElement) {
    return errors;
  }

  const fields = ["name", "agency", "city", "phone", "email"];

  for (const fieldName of fields) {
    const element = formElement.elements.namedItem(fieldName);
    if (!element || typeof element.checkValidity !== "function") {
      continue;
    }

    if (element.checkValidity()) {
      continue;
    }

    const { validity } = element;

    if (validity.valueMissing) {
      errors[fieldName] = `Поле «${AGENT_FIELD_LABELS[fieldName]}» обязательно для заполнения.`;
    } else if (validity.tooShort) {
      errors[fieldName] = `Минимальная длина поля — ${element.minLength} симв.`;
    } else if (validity.tooLong) {
      errors[fieldName] = `Максимальная длина поля — ${element.maxLength} симв.`;
    } else if (validity.typeMismatch && fieldName === "email") {
      errors[fieldName] = "Введите корректный адрес электронной почты.";
    } else if (validity.patternMismatch && fieldName === "phone") {
      errors[fieldName] = "Телефон может содержать только цифры, пробелы и символы + - ( ).";
    } else {
      errors[fieldName] =
        element.validationMessage || "Некорректное значение поля.";
    }
  }

  return errors;
}

export function validateAgentForm(
  values,
  { rules = DEFAULT_VALIDATION_RULES, existingAgents = [], editId = null } = {},
) {
  const errors = {};

  const name = String(values.name ?? "").trim();
  const agency = String(values.agency ?? "").trim();
  const city = String(values.city ?? "").trim();
  const phone = String(values.phone ?? "").trim();
  const email = String(values.email ?? "").trim();

  if (!name) {
    errors.name = "Введите имя риелтора.";
  } else if (name.length < rules.agentNameMinLength) {
    errors.name = `Имя должно содержать не менее ${rules.agentNameMinLength} символов.`;
  } else if (name.length > rules.agentNameMaxLength) {
    errors.name = `Имя должно содержать не более ${rules.agentNameMaxLength} символов.`;
  } else if (!HAS_LETTER_REGEX.test(name)) {
    errors.name = "Имя должно содержать хотя бы одну букву.";
  }

  if (!agency) {
    errors.agency = "Укажите агентство или отдел.";
  } else if (agency.length < rules.agentAgencyMinLength) {
    errors.agency = `Название агентства должно содержать не менее ${rules.agentAgencyMinLength} символов.`;
  } else if (agency.length > rules.agentAgencyMaxLength) {
    errors.agency = `Название агентства должно содержать не более ${rules.agentAgencyMaxLength} символов.`;
  }

  if (!city) {
    errors.city = "Укажите город.";
  } else if (city.length < rules.agentCityMinLength) {
    errors.city = `Название города должно содержать не менее ${rules.agentCityMinLength} символов.`;
  } else if (city.length > rules.agentCityMaxLength) {
    errors.city = `Название города должно содержать не более ${rules.agentCityMaxLength} символов.`;
  } else if (!HAS_LETTER_REGEX.test(city)) {
    errors.city = "Название города должно содержать хотя бы одну букву.";
  }

  const digitsCount = phone.replace(/\D/g, "").length;
  if (!phone) {
    errors.phone = "Укажите номер телефона.";
  } else if (!PHONE_ALLOWED_REGEX.test(phone)) {
    errors.phone = "Телефон содержит недопустимые символы.";
  } else if (
    digitsCount < rules.agentPhoneMinDigits ||
    digitsCount > rules.agentPhoneMaxDigits
  ) {
    errors.phone = `Бизнес-правило: телефон должен содержать от ${rules.agentPhoneMinDigits} до ${rules.agentPhoneMaxDigits} цифр.`;
  }

  if (!email) {
    errors.email = "Укажите email.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "Введите корректный адрес электронной почты.";
  } else {
    const duplicate = existingAgents.find(
      (item) =>
        item.id !== editId &&
        String(item.email ?? "").trim().toLowerCase() === email.toLowerCase(),
    );
    if (duplicate) {
      errors.email = `Бизнес-правило: email «${email}» уже используется (${duplicate.name}).`;
    }
  }

  return errors;
}
