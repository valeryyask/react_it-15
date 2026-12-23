// src/store/store.js — ХРАНИЛИЩЕ Redux (структура аналогична эталонному проекту).

import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import propertiesReducer from "./slices/propertiesSlice";
import agentsReducer from "./slices/agentsSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    properties: propertiesReducer,
    agents: agentsReducer,
  },
});
