// src/store/selectors/propertiesSelectors.js — мемоизированные селекторы недвижимости.

import { createSelector } from "@reduxjs/toolkit";
import { HIGH_PRICE_LIMIT } from "../slices/propertiesSlice";

export const selectPropertiesState = (state) => state.properties;

export const selectProperties = createSelector(
  [selectPropertiesState],
  (properties) => properties.items,
);

export const selectPropertiesStatus = createSelector(
  [selectPropertiesState],
  (properties) => properties.status,
);

export const selectPropertiesError = createSelector(
  [selectPropertiesState],
  (properties) => properties.error,
);

export const selectIsSavingProperty = createSelector(
  [selectPropertiesState],
  (properties) => properties.isSaving,
);

export const selectDeletingPropertyIds = createSelector(
  [selectPropertiesState],
  (properties) => properties.deletingIds,
);

export const selectPropertiesOperationError = createSelector(
  [selectPropertiesState],
  (properties) => properties.operationError,
);

export const selectPropertyById = createSelector(
  [selectProperties, (_, id) => id],
  (items, id) => items.find((item) => item.id === id),
);

export const selectPropertiesStats = createSelector(
  [selectProperties],
  (items) => {
    let totalArea = 0;
    let totalValue = 0;
    let highPriceCount = 0;

    for (const item of items) {
      totalArea += Number(item.area) || 0;
      totalValue += Number(item.price) || 0;
      if (item.price >= HIGH_PRICE_LIMIT) highPriceCount += 1;
    }

    return {
      count: items.length,
      totalArea,
      totalValue: Math.round(totalValue),
      highPriceCount,
    };
  },
);

export const selectIsPropertyDeleting = createSelector(
  [selectDeletingPropertyIds, (_, id) => id],
  (deletingIds, id) => deletingIds.includes(id),
);
