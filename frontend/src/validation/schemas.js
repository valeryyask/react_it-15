// src/validation/schemas.js — схемы валидации на библиотеке Yup для Formik.

import * as Yup from "yup";

export const PROPERTY_TYPES = [
  "Квартира",
  "Дом",
  "Коммерческая",
  "Апартаменты",
  "Пентхаус",
];

const FORBIDDEN_WORDS = ["тест", "test", "демо", "demo"];
const HAS_LETTER_REGEX = /[a-zA-Zа-яА-ЯёЁ]/;
const PHONE_ALLOWED_REGEX = /^[+\d\s\-()xX.]+$/;

export const PREMIUM_PRICE_THRESHOLD = 200000;

export const PROPERTY_FIELD_LABELS = {
  title: "Название",
  type: "Тип недвижимости",
  location: "Локация",
  area: "Площадь (м²)",
  price: "Цена ($)",
  description: "Описание",
};

export const AGENT_FIELD_LABELS = {
  name: "Имя риелтора",
  agency: "Агентство / Отдел",
  city: "Город",
  phone: "Телефон",
  email: "Email",
};

export function createPropertySchema(existingProperties = [], editId = null) {
  return Yup.object({
    title: Yup.string()
      .trim()
      .required("Введите название объекта недвижимости.")
      .min(3, "Название должно содержать не менее 3 символов.")
      .max(100, "Название должно содержать не более 100 символов.")
      .matches(HAS_LETTER_REGEX, "Название должно содержать хотя бы одну букву.")
      .test("no-forbidden-words", (value, ctx) => {
        if (!value) return true;
        const lower = value.toLowerCase();
        const found = FORBIDDEN_WORDS.find((word) => lower.includes(word));
        if (found) {
          return ctx.createError({
            message: `Название не должно содержать запрещённое слово «${found}».`,
          });
        }
        return true;
      }),

    type: Yup.string()
      .trim()
      .required("Выберите тип недвижимости.")
      .oneOf(PROPERTY_TYPES, `Допустимые типы: ${PROPERTY_TYPES.join(", ")}.`),

    location: Yup.string()
      .trim()
      .required("Укажите локацию (город, район или адрес).")
      .min(5, "Локация должна содержать не менее 5 символов.")
      .max(120, "Локация должна содержать не более 120 символов.")
      .matches(HAS_LETTER_REGEX, "Локация должна содержать хотя бы одну букву.")
      .test(
        "unique-property",
        "Объект с таким названием и локацией уже существует.",
        function (value) {
          const title = String(this.parent.title ?? "").trim().toLowerCase();
          const location = String(value ?? "").trim().toLowerCase();
          if (!title || !location) return true;
          return !existingProperties.some(
            (item) =>
              item.id !== editId &&
              String(item.title ?? "").trim().toLowerCase() === title &&
              String(item.location ?? "").trim().toLowerCase() === location,
          );
        },
      ),

    area: Yup.number()
      .transform((value, originalValue) =>
        String(originalValue).trim() === "" ? undefined : value,
      )
      .typeError("Площадь должна быть числом.")
      .required("Укажите площадь объекта.")
      .min(10, "Площадь должна быть от 10 до 5 000 м².")
      .max(5000, "Площадь должна быть от 10 до 5 000 м²."),

    price: Yup.number()
      .transform((value, originalValue) =>
        String(originalValue).trim() === "" ? undefined : value,
      )
      .typeError("Цена должна быть числом.")
      .required("Укажите стоимость объекта.")
      .min(10000, "Цена должна быть от $10 000 до $5 000 000.")
      .max(5000000, "Цена должна быть от $10 000 до $5 000 000.")
      .test("price-per-sqm", function (value) {
        const area = Number(this.parent.area);
        if (!value || !Number.isFinite(area) || area < 10 || area > 5000) {
          return true;
        }
        const pricePerSqm = value / area;
        if (pricePerSqm < 500 || pricePerSqm > 20000) {
          return this.createError({
            message: `Цена за м² ($${Math.round(pricePerSqm).toLocaleString()}/м²) должна быть в диапазоне $500–$20 000/м².`,
          });
        }
        return true;
      }),

    description: Yup.string()
      .trim()
      .max(500, "Описание должно содержать не более 500 символов.")
      .when("price", {
        is: (price) => Number(price) >= PREMIUM_PRICE_THRESHOLD,
        then: (schema) =>
          schema
            .required(
              `Для премиум-объекта (≥ $${PREMIUM_PRICE_THRESHOLD.toLocaleString()}) обязательно описание (от 10 символов).`,
            )
            .min(10, "Описание премиум-объекта должно содержать не менее 10 символов."),
      }),
  });
}

export function createAgentSchema(existingAgents = [], editId = null) {
  return Yup.object({
    name: Yup.string()
      .trim()
      .required("Введите имя риелтора.")
      .min(2, "Имя должно содержать не менее 2 символов.")
      .max(80, "Имя должно содержать не более 80 символов.")
      .matches(HAS_LETTER_REGEX, "Имя должно содержать хотя бы одну букву."),

    agency: Yup.string()
      .trim()
      .required("Укажите агентство или отдел.")
      .min(2, "Название агентства должно содержать не менее 2 символов.")
      .max(100, "Название агентства должно содержать не более 100 символов."),

    city: Yup.string()
      .trim()
      .required("Укажите город.")
      .min(2, "Название города должно содержать не менее 2 символов.")
      .max(80, "Название города должно содержать не более 80 символов.")
      .matches(HAS_LETTER_REGEX, "Название города должно содержать хотя бы одну букву."),

    phone: Yup.string()
      .trim()
      .required("Укажите номер телефона.")
      .matches(PHONE_ALLOWED_REGEX, "Телефон содержит недопустимые символы.")
      .test(
        "phone-digits",
        "Телефон должен содержать от 7 до 15 цифр.",
        (value) => {
          if (!value) return true;
          const digits = value.replace(/\D/g, "").length;
          return digits >= 7 && digits <= 15;
        },
      ),

    email: Yup.string()
      .trim()
      .required("Укажите email.")
      .email("Введите корректный адрес электронной почты.")
      .test("unique-email", "Этот email уже используется другим риелтором.", (value) => {
        if (!value) return true;
        const lower = value.toLowerCase();
        return !existingAgents.some(
          (item) =>
            item.id !== editId &&
            String(item.email ?? "").trim().toLowerCase() === lower,
        );
      }),
  });
}

export function formatErrorsForDialog(errors, labels) {
  return Object.entries(errors).map(([field, message]) => ({
    field,
    label: labels[field] ?? field,
    message,
  }));
}
