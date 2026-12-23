// src/store/slices/propertiesSlice.js — СЛАЙС ОБЪЕКТОВ НЕДВИЖИМОСТИ.
// Полный CRUD: загрузка, добавление, изменение, одиночное и массовое удаление.

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { propertyService } from "../../services/PropertyService";
import { delay } from "../../utils/delay";

export const HIGH_PRICE_LIMIT = 200000;

export const fetchProperties = createAsyncThunk(
  "properties/fetch",
  async () => {
    await delay(600);
    return propertyService.all().map((item) => ({ ...item }));
  },
  {
    condition: (_, { getState }) => getState().properties.status !== "loading",
  },
);

export const addProperty = createAsyncThunk(
  "properties/add",
  async (data, { rejectWithValue }) => {
    await delay(400);
    if (!data.title || !data.title.trim()) {
      return rejectWithValue("Введите название объекта");
    }
    if (data.price < 0 || data.area < 0) {
      return rejectWithValue("Цена и площадь не могут быть отрицательными");
    }
    const created = propertyService.add({ ...data, title: data.title.trim() });
    return { ...created };
  },
);

export const editProperty = createAsyncThunk(
  "properties/edit",
  async ({ id, item }, { rejectWithValue }) => {
    await delay(400);
    if (!item.title || !item.title.trim()) {
      return rejectWithValue("Введите название объекта");
    }
    if (item.price < 0 || item.area < 0) {
      return rejectWithValue("Цена и площадь не могут быть отрицательными");
    }
    const updated = propertyService.update(id, {
      ...item,
      title: item.title.trim(),
    });
    if (!updated) {
      return rejectWithValue("Объект недвижимости не найден");
    }
    return { ...updated };
  },
);

export const deleteProperty = createAsyncThunk(
  "properties/delete",
  async (id, { rejectWithValue }) => {
    await delay(400);
    const removed = propertyService.delete(id);
    if (!removed) {
      return rejectWithValue("Объект недвижимости не найден");
    }
    return id;
  },
);

export const deleteMultipleProperties = createAsyncThunk(
  "properties/deleteMultiple",
  async (ids, { rejectWithValue }) => {
    await delay(400);
    if (!Array.isArray(ids) || ids.length === 0) {
      return rejectWithValue("Выберите хотя бы один объект для удаления");
    }
    propertyService.deleteMany(ids);
    return ids;
  },
);

const propertiesSlice = createSlice({
  name: "properties",
  initialState: {
    items: [],
    status: "idle",
    error: null,
    isSaving: false,
    deletingIds: [],
    operationError: null,
  },
  reducers: {
    clearPropertiesError(state) {
      state.error = null;
      state.operationError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProperties.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProperties.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchProperties.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? action.error.message;
      })
      .addCase(addProperty.pending, (state) => {
        state.isSaving = true;
        state.operationError = null;
      })
      .addCase(addProperty.fulfilled, (state, action) => {
        state.isSaving = false;
        state.items.push(action.payload);
      })
      .addCase(addProperty.rejected, (state, action) => {
        state.isSaving = false;
        state.operationError = action.payload ?? action.error.message;
      })
      .addCase(editProperty.pending, (state) => {
        state.isSaving = true;
        state.operationError = null;
      })
      .addCase(editProperty.fulfilled, (state, action) => {
        state.isSaving = false;
        state.items = state.items.map((item) =>
          item.id === action.payload.id ? action.payload : item,
        );
      })
      .addCase(editProperty.rejected, (state, action) => {
        state.isSaving = false;
        state.operationError = action.payload ?? action.error.message;
      })
      .addCase(deleteProperty.pending, (state, action) => {
        state.deletingIds.push(action.meta.arg);
        state.operationError = null;
      })
      .addCase(deleteProperty.fulfilled, (state, action) => {
        state.deletingIds = state.deletingIds.filter(
          (id) => id !== action.meta.arg,
        );
        state.items = state.items.filter((item) => item.id !== action.payload);
      })
      .addCase(deleteProperty.rejected, (state, action) => {
        state.deletingIds = state.deletingIds.filter(
          (id) => id !== action.meta.arg,
        );
        state.operationError = action.payload ?? action.error.message;
      })
      .addCase(deleteMultipleProperties.pending, (state, action) => {
        state.isSaving = true;
        state.deletingIds = [
          ...new Set([...state.deletingIds, ...action.meta.arg]),
        ];
        state.operationError = null;
      })
      .addCase(deleteMultipleProperties.fulfilled, (state, action) => {
        const removedSet = new Set(action.payload);
        state.isSaving = false;
        state.deletingIds = state.deletingIds.filter(
          (id) => !removedSet.has(id),
        );
        state.items = state.items.filter((item) => !removedSet.has(item.id));
      })
      .addCase(deleteMultipleProperties.rejected, (state, action) => {
        const attemptedSet = new Set(action.meta.arg ?? []);
        state.isSaving = false;
        state.deletingIds = state.deletingIds.filter(
          (id) => !attemptedSet.has(id),
        );
        state.operationError = action.payload ?? action.error.message;
      });
  },
});

export const { clearPropertiesError } = propertiesSlice.actions;
export default propertiesSlice.reducer;
