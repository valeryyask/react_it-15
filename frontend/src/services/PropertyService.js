// src/services/PropertyService.js — СЕРВИС-ЗАГЛУШКА объектов недвижимости.
// Хранит данные в памяти и предоставляет методы all / get / add / update / delete / deleteMany.

import Property from "../models/Property";

export default class PropertyService {
  #properties;

  constructor(initial = []) {
    this.#properties = initial;
  }

  all() {
    return this.#properties;
  }

  get(id) {
    return this.#properties.find((item) => item.id === id);
  }

  add({ title, type, location, area, price, description = "" }) {
    const newProperty = new Property(
      this.#nextId(),
      title,
      type || "Квартира",
      location || "Минск",
      Number(area) || 0,
      Number(price) || 0,
      description,
      new Date().toISOString(),
    );
    this.#properties = [...this.#properties, newProperty];
    return newProperty;
  }

  update(id, { title, type, location, area, price, description = "" }) {
    const existing = this.get(id);
    if (!existing) {
      return null;
    }

    const updated = new Property(
      existing.id,
      title,
      type || existing.type,
      location || existing.location,
      Number(area) || 0,
      Number(price) || 0,
      description,
      existing.createdAt,
    );

    this.#properties = this.#properties.map((item) =>
      item.id === id ? updated : item,
    );
    return updated;
  }

  delete(id) {
    const lengthBefore = this.#properties.length;
    this.#properties = this.#properties.filter((item) => item.id !== id);
    return this.#properties.length !== lengthBefore;
  }

  deleteMany(ids) {
    const idSet = new Set(ids);
    const lengthBefore = this.#properties.length;
    this.#properties = this.#properties.filter((item) => !idSet.has(item.id));
    return lengthBefore - this.#properties.length;
  }

  #nextId() {
    const lastId = this.#properties.reduce(
      (maxId, item) => Math.max(maxId, Number(item.id) || 0),
      0,
    );
    return lastId + 1;
  }
}

export const propertyService = new PropertyService([
  new Property(
    1,
    "Квартира в Москве",
    "Квартира",
    "Москва, Пресненский р-н",
    65,
    180000,
    "Светлая двухкомнатная квартира с ремонтом рядом с метро.",
    "2026-09-10T10:00:00.000Z",
  ),
  new Property(
    2,
    "Загородный дом",
    "Дом",
    "Московская обл., Истра",
    180,
    250000,
    "Просторный кирпичный дом с участком 12 соток и гаражом.",
    "2026-09-22T12:30:00.000Z",
  ),
  new Property(
    3,
    "Офис в центре",
    "Коммерческая",
    "Санкт-Петербург, Центральный р-н",
    95,
    140000,
    "Офисное помещение класса B с панорамными окнами и парковкой.",
    "2026-10-04T09:15:00.000Z",
  ),
  new Property(
    4,
    "Студия у моря",
    "Апартаменты",
    "Сочи, Адлер",
    38,
    95000,
    "Апартаменты в 5 минутах ходьбы от набережной.",
    "2026-10-18T14:20:00.000Z",
  ),
  new Property(
    5,
    "Коттедж с участком",
    "Дом",
    "Ленинградская обл., Выборг",
    140,
    190000,
    "Уютный коттедж у леса, все коммуникации подключены.",
    "2026-11-02T16:45:00.000Z",
  ),
  new Property(
    6,
    "Пентхаус с террасой",
    "Пентхаус",
    "Москва, Хамовники",
    160,
    420000,
    "Видовой пентхаус с открытой террасой и системой умного дома.",
    "2026-11-15T11:00:00.000Z",
  ),
]);
