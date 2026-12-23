// src/utils/propertyValidator.js — ВАЛИДАТОР объектов недвижимости.
// Объединяет проверку HTML5 Constraint Validation API и бизнес-правила для Formik
// с использованием констант, загруженных из сервиса.

import { DEFAULT_VALIDATION_RULES } from "../services/validationService";

export const PROPERTY_FIELD_LABELS = {
  title: "Название",
  type: "Тип недвижимости",
  location: "Локация",
  area: "Площадь (м²)",
  price: "Цена ($)",
  description: "Описание",
};

const HAS_LETTER_REGEX = /[a-zA-Zа-яА-ЯёЁ]/;

export function collectPropertyHtml5Errors(
  formElement,
  rules = DEFAULT_VALIDATION_RULES,
) {
  const errors = {};
  if (!formElement) {
    return errors;
  }

  const fields = ["title", "type", "location", "area", "price", "description"];

  for (const fieldName of fields) {
    const element = formElement.elements.namedItem(fieldName);
    if (!element || typeof element.checkValidity !== "function") {
      continue;
    }

    if (element.checkValidity()) {
      continue;
    }

    const { validity } = element;

    if (validity.badInput) {
      errors[fieldName] = "Введите корректное числовое значение.";
    } else if (validity.valueMissing) {
      errors[fieldName] =
        fieldName === "type"
          ? "Выберите тип недвижимости из списка."
          : `Поле «${PROPERTY_FIELD_LABELS[fieldName]}» обязательно для заполнения.`;
    } else if (validity.tooShort) {
      errors[fieldName] = `Минимальная длина поля — ${element.minLength} симв.`;
    } else if (validity.tooLong) {
      errors[fieldName] = `Максимальная длина поля — ${element.maxLength} симв.`;
    } else if (validity.rangeUnderflow) {
      errors[fieldName] =
        fieldName === "area"
          ? `Площадь не должна быть меньше ${rules.areaMin} м².`
          : `Цена не должна быть меньше $${rules.priceMin.toLocaleString()}.`;
    } else if (validity.rangeOverflow) {
      errors[fieldName] =
        fieldName === "area"
          ? `Площадь не должна превышать ${rules.areaMax} м².`
          : `Цена не должна превышать $${rules.priceMax.toLocaleString()}.`;
    } else if (validity.stepMismatch) {
      errors[fieldName] = "Укажите корректный шаг числового значения.";
    } else {
      errors[fieldName] =
        element.validationMessage || "Некорректное значение поля.";
    }
  }

  return errors;
}

export function validatePropertyForm(
  values,
  { rules = DEFAULT_VALIDATION_RULES, existingProperties = [], editId = null } = {},
) {
  const errors = {};

  const title = String(values.title ?? "").trim();
  const type = String(values.type ?? "").trim();
  const location = String(values.location ?? "").trim();
  const rawArea = String(values.area ?? "").trim();
  const rawPrice = String(values.price ?? "").trim();
  const area = Number(rawArea);
  const price = Number(rawPrice);
  const description = String(values.description ?? "").trim();

  // 1. Название
  if (!title) {
    errors.title = "Введите название объекта недвижимости.";
  } else if (title.length < rules.titleMinLength) {
    errors.title = `Название должно содержать не менее ${rules.titleMinLength} символов.`;
  } else if (title.length > rules.titleMaxLength) {
    errors.title = `Название должно содержать не более ${rules.titleMaxLength} символов.`;
  } else if (!HAS_LETTER_REGEX.test(title)) {
    errors.title = "Название должно содержать хотя бы одну букву.";
  } else {
    const lowerTitle = title.toLowerCase();
    const forbidden = rules.forbiddenWords.find((word) =>
      lowerTitle.includes(word.toLowerCase()),
    );
    if (forbidden) {
      errors.title = `Бизнес-правило: название не должно содержать слово «${forbidden}».`;
    }
  }

  // 2. Тип
  if (!type) {
    errors.type = "Выберите тип недвижимости.";
  } else if (!rules.propertyTypes.includes(type)) {
    errors.type = `Бизнес-правило: допустимые типы — ${rules.propertyTypes.join(", ")}.`;
  }

  // 3. Локация + уникальность пары (Название + Локация)
  if (!location) {
    errors.location = "Укажите локацию (город, район или адрес).";
  } else if (location.length < rules.locationMinLength) {
    errors.location = `Локация должна содержать не менее ${rules.locationMinLength} символов.`;
  } else if (location.length > rules.locationMaxLength) {
    errors.location = `Локация должна содержать не более ${rules.locationMaxLength} символов.`;
  } else if (!HAS_LETTER_REGEX.test(location)) {
    errors.location = "Локация должна содержать хотя бы одну букву.";
  } else if (title) {
    const duplicate = existingProperties.find(
      (item) =>
        item.id !== editId &&
        String(item.title ?? "").trim().toLowerCase() === title.toLowerCase() &&
        String(item.location ?? "").trim().toLowerCase() ===
          location.toLowerCase(),
    );
    if (duplicate) {
      errors.location = `Бизнес-правило: объект «${title}» по адресу «${location}» уже существует.`;
    }
  }

  // 4. Площадь
  if (!rawArea) {
    errors.area = "Укажите площадь объекта.";
  } else if (!Number.isFinite(area)) {
    errors.area = "Площадь должна быть корректным числом.";
  } else if (area < rules.areaMin || area > rules.areaMax) {
    errors.area = `Бизнес-правило: площадь должна быть в диапазоне ${rules.areaMin}–${rules.areaMax} м².`;
  }

  // 5. Цена + межполевое бизнес-правило: цена за м²
  if (!rawPrice) {
    errors.price = "Укажите стоимость объекта.";
  } else if (!Number.isFinite(price)) {
    errors.price = "Цена должна быть корректным числом.";
  } else if (price < rules.priceMin || price > rules.priceMax) {
    errors.price = `Бизнес-правило: цена должна быть от $${rules.priceMin.toLocaleString()} до $${rules.priceMax.toLocaleString()}.`;
  } else if (Number.isFinite(area) && area > 0 && !errors.area) {
    const pricePerSqm = price / area;
    if (
      pricePerSqm < rules.pricePerSqmMin ||
      pricePerSqm > rules.pricePerSqmMax
    ) {
      errors.price = `Бизнес-правило: цена за м² ($${Math.round(pricePerSqm).toLocaleString()}/м²) должна быть в диапазоне $${rules.pricePerSqmMin.toLocaleString()}–$${rules.pricePerSqmMax.toLocaleString()}/м².`;
    }
  }

  // 6. Описание (межполевое правило: обязательно для премиум-объектов)
  if (description.length > rules.descriptionMaxLength) {
    errors.description = `Описание должно содержать не более ${rules.descriptionMaxLength} символов.`;
  } else if (Number.isFinite(price) && price >= rules.premiumPriceThreshold) {
    if (!description) {
      errors.description = `Бизнес-правило: для премиум-объекта (≥ $${rules.premiumPriceThreshold.toLocaleString()}) необходимо описание (минимум ${rules.descriptionMinLengthWhenPremium} симв.).`;
    } else if (description.length < rules.descriptionMinLengthWhenPremium) {
      errors.description = `Бизнес-правило: описание премиум-объекта должно содержать не менее ${rules.descriptionMinLengthWhenPremium} символов.`;
    }
  }

  return errors;
}

export function formatValidationErrors(errors, labels = PROPERTY_FIELD_LABELS) {
  return Object.entries(errors).map(([field, message]) => ({
    field,
    label: labels[field] ?? field,
    message,
  }));
}
