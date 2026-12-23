// src/models/Property.js — МОДЕЛЬ "Объект недвижимости".
// Класс описывает, из каких полей состоит одна запись таблицы недвижимости.

export default class Property {
  constructor(
    id,
    title,
    type,
    location,
    area,
    price,
    description = "",
    createdAt = new Date().toISOString(),
  ) {
    this.id = id; // уникальный идентификатор
    this.title = title; // название объекта
    this.type = type; // тип (Квартира, Дом, Коммерческая, Апартаменты, Пентхаус)
    this.location = location; // расположение / адрес
    this.area = area; // площадь в м²
    this.price = price; // стоимость в USD ($)
    this.description = description; // описание (обязательно для премиум-объектов)
    this.createdAt = createdAt; // дата добавления (для сортировки по дате)
  }
}
