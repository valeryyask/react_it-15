// src/store/slices/agentsSlice.js — СЛАЙС РИЕЛТОРОВ / АГЕНТОВ.
// Список загружается реальным запросом fetch к JSONPlaceholder.
// Поддерживает добавление, редактирование, одиночное и массовое удаление.

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { apiClient } from "../../services/apiClient";
import { delay } from "../../utils/delay";

const AGENTS_URL = "https://jsonplaceholder.typicode.com/users";

export const fetchAgents = createAsyncThunk(
  "agents/fetch",
  async (_, { rejectWithValue, signal }) => {
    try {
      const response = await apiClient.get(AGENTS_URL, { signal });
      return response.data.map((user) => ({
        id: user.id,
        name: user.name,
        agency: user.company.name,
        city: user.address.city,
        phone: user.phone,
        email: user.email,
      }));
    } catch (error) {
      if (error.response) {
        return rejectWithValue(`Ошибка сервера: ${error.response.status}`);
      }
      return rejectWithValue(
        "Не удалось загрузить список агентов. Проверьте подключение к сети.",
      );
    }
  },
  {
    condition: (_, { getState }) => getState().agents.status !== "loading",
  },
);

export const addAgent = createAsyncThunk(
  "agents/add",
  async (data, { getState, rejectWithValue }) => {
    await delay(400);
    const name = data.name?.trim() || "";
    const city = data.city?.trim() || "";
    if (!name) return rejectWithValue("Введите имя риелтора");
    if (!city) return rejectWithValue("Введите город");

    const lastId = getState().agents.items.reduce(
      (maxId, item) => Math.max(maxId, Number(item.id) || 0),
      0,
    );
    return {
      id: lastId + 1,
      name,
      agency: data.agency?.trim() || "Независимый риелтор",
      city,
      phone: data.phone?.trim() || "—",
      email: data.email?.trim() || "—",
    };
  },
);

export const editAgent = createAsyncThunk(
  "agents/edit",
  async ({ id, item }, { getState, rejectWithValue }) => {
    await delay(400);
    const existing = getState().agents.items.find((a) => a.id === id);
    if (!existing) return rejectWithValue("Риелтор не найден");

    const name = item.name?.trim() || "";
    const city = item.city?.trim() || "";
    if (!name) return rejectWithValue("Введите имя риелтора");
    if (!city) return rejectWithValue("Введите город");

    return {
      ...existing,
      name,
      agency: item.agency?.trim() || "Независимый риелтор",
      city,
      phone: item.phone?.trim() || "—",
      email: item.email?.trim() || "—",
    };
  },
);

export const deleteAgent = createAsyncThunk(
  "agents/delete",
  async (id, { getState, rejectWithValue }) => {
    await delay(400);
    const exists = getState().agents.items.some((item) => item.id === id);
    if (!exists) return rejectWithValue("Агент не найден");
    return id;
  },
);

export const deleteMultipleAgents = createAsyncThunk(
  "agents/deleteMultiple",
  async (ids, { rejectWithValue }) => {
    await delay(400);
    if (!Array.isArray(ids) || ids.length === 0) {
      return rejectWithValue("Выберите хотя бы одного риелтора для удаления");
    }
    return ids;
  },
);

const agentsSlice = createSlice({
  name: "agents",
  initialState: {
    items: [],
    status: "idle",
    error: null,
    isSaving: false,
    deletingIds: [],
    operationError: null,
  },
  reducers: {
    clearAgentsError(state) {
      state.error = null;
      state.operationError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAgents.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAgents.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchAgents.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? action.error.message;
      })
      .addCase(addAgent.pending, (state) => {
        state.isSaving = true;
        state.operationError = null;
      })
      .addCase(addAgent.fulfilled, (state, action) => {
        state.isSaving = false;
        state.items.push(action.payload);
      })
      .addCase(addAgent.rejected, (state, action) => {
        state.isSaving = false;
        state.operationError = action.payload ?? action.error.message;
      })
      .addCase(editAgent.pending, (state) => {
        state.isSaving = true;
        state.operationError = null;
      })
      .addCase(editAgent.fulfilled, (state, action) => {
        state.isSaving = false;
        state.items = state.items.map((item) =>
          item.id === action.payload.id ? action.payload : item,
        );
      })
      .addCase(editAgent.rejected, (state, action) => {
        state.isSaving = false;
        state.operationError = action.payload ?? action.error.message;
      })
      .addCase(deleteAgent.pending, (state, action) => {
        state.deletingIds.push(action.meta.arg);
        state.operationError = null;
      })
      .addCase(deleteAgent.fulfilled, (state, action) => {
        state.deletingIds = state.deletingIds.filter(
          (id) => id !== action.meta.arg,
        );
        state.items = state.items.filter((item) => item.id !== action.payload);
      })
      .addCase(deleteAgent.rejected, (state, action) => {
        state.deletingIds = state.deletingIds.filter(
          (id) => id !== action.meta.arg,
        );
        state.operationError = action.payload ?? action.error.message;
      })
      .addCase(deleteMultipleAgents.pending, (state, action) => {
        state.isSaving = true;
        state.deletingIds = [
          ...new Set([...state.deletingIds, ...action.meta.arg]),
        ];
        state.operationError = null;
      })
      .addCase(deleteMultipleAgents.fulfilled, (state, action) => {
        const removedSet = new Set(action.payload);
        state.isSaving = false;
        state.deletingIds = state.deletingIds.filter(
          (id) => !removedSet.has(id),
        );
        state.items = state.items.filter((item) => !removedSet.has(item.id));
      })
      .addCase(deleteMultipleAgents.rejected, (state, action) => {
        const attemptedSet = new Set(action.meta.arg ?? []);
        state.isSaving = false;
        state.deletingIds = state.deletingIds.filter(
          (id) => !attemptedSet.has(id),
        );
        state.operationError = action.payload ?? action.error.message;
      });
  },
});

export const { clearAgentsError } = agentsSlice.actions;
export default agentsSlice.reducer;
