// src/services/validationService.js — СЕРВИС загрузки константных правил валидации.
// Запрашивает /validation-rules.json (можно переопределить через VITE_VALIDATION_RULES_URL).
// При недоступности сервиса используются резервные константы DEFAULT_VALIDATION_RULES.

export const DEFAULT_VALIDATION_RULES = {
  propertyTypes: ["Квартира", "Дом", "Коммерческая", "Апартаменты", "Пентхаус"],
  titleMinLength: 3,
  titleMaxLength: 100,
  forbiddenWords: ["тест", "test", "демо", "demo"],
  locationMinLength: 5,
  locationMaxLength: 120,
  areaMin: 10,
  areaMax: 5000,
  priceMin: 10000,
  priceMax: 5000000,
  pricePerSqmMin: 500,
  pricePerSqmMax: 20000,
  descriptionMaxLength: 500,
  premiumPriceThreshold: 200000,
  descriptionMinLengthWhenPremium: 10,
  agentNameMinLength: 2,
  agentNameMaxLength: 80,
  agentAgencyMinLength: 2,
  agentAgencyMaxLength: 100,
  agentCityMinLength: 2,
  agentCityMaxLength: 80,
  agentPhoneMinDigits: 7,
  agentPhoneMaxDigits: 15,
};

const VALIDATION_RULES_URL =
  import.meta.env.VITE_VALIDATION_RULES_URL ?? "/validation-rules.json";

function normalizeRules(raw) {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_VALIDATION_RULES };
  }

  const pickNumber = (value, fallback) =>
    typeof value === "number" && Number.isFinite(value) && value >= 0
      ? value
      : fallback;

  const pickStringArray = (value, fallback) =>
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === "string" && item.trim())
      ? value.map((item) => item.trim())
      : fallback;

  return {
    propertyTypes: pickStringArray(
      raw.propertyTypes,
      DEFAULT_VALIDATION_RULES.propertyTypes,
    ),
    titleMinLength: pickNumber(
      raw.titleMinLength,
      DEFAULT_VALIDATION_RULES.titleMinLength,
    ),
    titleMaxLength: pickNumber(
      raw.titleMaxLength,
      DEFAULT_VALIDATION_RULES.titleMaxLength,
    ),
    forbiddenWords: pickStringArray(
      raw.forbiddenWords,
      DEFAULT_VALIDATION_RULES.forbiddenWords,
    ),
    locationMinLength: pickNumber(
      raw.locationMinLength,
      DEFAULT_VALIDATION_RULES.locationMinLength,
    ),
    locationMaxLength: pickNumber(
      raw.locationMaxLength,
      DEFAULT_VALIDATION_RULES.locationMaxLength,
    ),
    areaMin: pickNumber(raw.areaMin, DEFAULT_VALIDATION_RULES.areaMin),
    areaMax: pickNumber(raw.areaMax, DEFAULT_VALIDATION_RULES.areaMax),
    priceMin: pickNumber(raw.priceMin, DEFAULT_VALIDATION_RULES.priceMin),
    priceMax: pickNumber(raw.priceMax, DEFAULT_VALIDATION_RULES.priceMax),
    pricePerSqmMin: pickNumber(
      raw.pricePerSqmMin,
      DEFAULT_VALIDATION_RULES.pricePerSqmMin,
    ),
    pricePerSqmMax: pickNumber(
      raw.pricePerSqmMax,
      DEFAULT_VALIDATION_RULES.pricePerSqmMax,
    ),
    descriptionMaxLength: pickNumber(
      raw.descriptionMaxLength,
      DEFAULT_VALIDATION_RULES.descriptionMaxLength,
    ),
    premiumPriceThreshold: pickNumber(
      raw.premiumPriceThreshold,
      DEFAULT_VALIDATION_RULES.premiumPriceThreshold,
    ),
    descriptionMinLengthWhenPremium: pickNumber(
      raw.descriptionMinLengthWhenPremium,
      DEFAULT_VALIDATION_RULES.descriptionMinLengthWhenPremium,
    ),
    agentNameMinLength: pickNumber(
      raw.agentNameMinLength,
      DEFAULT_VALIDATION_RULES.agentNameMinLength,
    ),
    agentNameMaxLength: pickNumber(
      raw.agentNameMaxLength,
      DEFAULT_VALIDATION_RULES.agentNameMaxLength,
    ),
    agentAgencyMinLength: pickNumber(
      raw.agentAgencyMinLength,
      DEFAULT_VALIDATION_RULES.agentAgencyMinLength,
    ),
    agentAgencyMaxLength: pickNumber(
      raw.agentAgencyMaxLength,
      DEFAULT_VALIDATION_RULES.agentAgencyMaxLength,
    ),
    agentCityMinLength: pickNumber(
      raw.agentCityMinLength,
      DEFAULT_VALIDATION_RULES.agentCityMinLength,
    ),
    agentCityMaxLength: pickNumber(
      raw.agentCityMaxLength,
      DEFAULT_VALIDATION_RULES.agentCityMaxLength,
    ),
    agentPhoneMinDigits: pickNumber(
      raw.agentPhoneMinDigits,
      DEFAULT_VALIDATION_RULES.agentPhoneMinDigits,
    ),
    agentPhoneMaxDigits: pickNumber(
      raw.agentPhoneMaxDigits,
      DEFAULT_VALIDATION_RULES.agentPhoneMaxDigits,
    ),
  };
}

export async function loadValidationRules() {
  try {
    const response = await fetch(VALIDATION_RULES_URL, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    return {
      rules: normalizeRules(data),
      source: "service",
    };
  } catch (error) {
    console.warn(
      "Не удалось загрузить правила валидации с сервиса, используются значения по умолчанию:",
      error,
    );
    return {
      rules: { ...DEFAULT_VALIDATION_RULES },
      source: "default",
    };
  }
}
