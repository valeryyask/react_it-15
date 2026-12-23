// src/store/selectors/agentsSelectors.js — мемоизированные селекторы риелторов.

import { createSelector } from "@reduxjs/toolkit";

export const selectAgentsState = (state) => state.agents;

export const selectAgents = createSelector(
  [selectAgentsState],
  (agents) => agents.items,
);

export const selectAgentsStatus = createSelector(
  [selectAgentsState],
  (agents) => agents.status,
);

export const selectAgentsError = createSelector(
  [selectAgentsState],
  (agents) => agents.error,
);

export const selectIsSavingAgent = createSelector(
  [selectAgentsState],
  (agents) => agents.isSaving,
);

export const selectDeletingAgentIds = createSelector(
  [selectAgentsState],
  (agents) => agents.deletingIds,
);

export const selectAgentsOperationError = createSelector(
  [selectAgentsState],
  (agents) => agents.operationError,
);

export const selectAgentsStats = createSelector([selectAgents], (items) => ({
  count: items.length,
  cities: new Set(items.map((item) => item.city)).size,
}));

export const selectIsAgentDeleting = createSelector(
  [selectDeletingAgentIds, (_, id) => id],
  (deletingIds, id) => deletingIds.includes(id),
);
