// server/index.js
// ---------------------------------------------------------
// СЕРВЕР-ЗАГЛУШКА (mock backend) для проекта "Агентство недвижимости".
// Поддерживает GET / POST / PUT / DELETE для /api/properties.
// ---------------------------------------------------------

import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

let properties = [
  {
    id: 1,
    title: "Квартира в Москве",
    type: "Квартира",
    location: "Москва, Пресненский р-н",
    area: 65,
    price: 180000,
    description: "Светлая двухкомнатная квартира с ремонтом рядом с метро.",
    createdAt: "2026-09-10T10:00:00.000Z",
  },
  {
    id: 2,
    title: "Загородный дом",
    type: "Дом",
    location: "Московская обл., Истра",
    area: 180,
    price: 250000,
    description: "Просторный кирпичный дом с участком 12 соток и гаражом.",
    createdAt: "2026-09-22T12:30:00.000Z",
  },
  {
    id: 3,
    title: "Офис в центре",
    type: "Коммерческая",
    location: "Санкт-Петербург, Центральный р-н",
    area: 95,
    price: 140000,
    description: "Офисное помещение класса B с панорамными окнами и парковкой.",
    createdAt: "2026-10-04T09:15:00.000Z",
  },
  {
    id: 4,
    title: "Студия у моря",
    type: "Апартаменты",
    location: "Сочи, Адлер",
    area: 38,
    price: 95000,
    description: "Апартаменты в 5 минутах ходьбы от набережной.",
    createdAt: "2026-10-18T14:20:00.000Z",
  },
  {
    id: 5,
    title: "Коттедж с участком",
    type: "Дом",
    location: "Ленинградская обл., Выборг",
    area: 140,
    price: 190000,
    description: "Уютный коттедж у леса, все коммуникации подключены.",
    createdAt: "2026-11-02T16:45:00.000Z",
  },
  {
    id: 6,
    title: "Пентхаус с террасой",
    type: "Пентхаус",
    location: "Москва, Хамовники",
    area: 160,
    price: 420000,
    description: "Видовой пентхаус с открытой террасой и системой умного дома.",
    createdAt: "2026-11-15T11:00:00.000Z",
  },
];

app.get("/", (req, res) => {
  res.send(
    "Сервер-заглушка агентства недвижимости работает. Используйте /api/properties",
  );
});

app.get("/api/properties", (req, res) => {
  res.json(properties);
});

app.post("/api/properties", (req, res) => {
  const { title, type, location, area, price, description } = req.body || {};

  if (!title) {
    return res.status(400).json({ error: 'Поле "title" обязательно' });
  }

  const newProperty = {
    id: Date.now(),
    title,
    type: type || "Квартира",
    location: location || "Не указан",
    area: Number(area) || 0,
    price: Number(price) || 0,
    description: description || "",
    createdAt: new Date().toISOString(),
  };

  properties.push(newProperty);
  res.status(201).json(newProperty);
});

app.put("/api/properties/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = properties.findIndex((item) => item.id === id);

  if (index === -1) {
    return res
      .status(404)
      .json({ error: "Объект недвижимости с таким id не найден" });
  }

  const { title, type, location, area, price, description } = req.body || {};
  if (!title) {
    return res.status(400).json({ error: 'Поле "title" обязательно' });
  }

  const updated = {
    ...properties[index],
    title,
    type: type || properties[index].type,
    location: location || properties[index].location,
    area: Number(area) || 0,
    price: Number(price) || 0,
    description: description ?? properties[index].description ?? "",
  };

  properties[index] = updated;
  res.json(updated);
});

app.delete("/api/properties/:id", (req, res) => {
  const id = Number(req.params.id);
  const existed = properties.some((item) => item.id === id);

  properties = properties.filter((item) => item.id !== id);

  if (!existed) {
    return res
      .status(404)
      .json({ error: "Объект недвижимости с таким id не найден" });
  }

  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Сервер-заглушка запущен: http://localhost:${PORT}`);
});
