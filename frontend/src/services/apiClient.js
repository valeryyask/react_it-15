// src/services/apiClient.js — простой общий клиент Axios для HTTP-запросов.
// В отличие от fetch, Axios сам парсит JSON (response.data) и бросает ошибку при 4xx/5xx.

import axios from "axios";

export const apiClient = axios.create({
  timeout: 10000,
});
