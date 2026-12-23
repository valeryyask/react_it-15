// src/store/selectors/authSelectors.js — мемоизированные селекторы авторизации.

import { createSelector } from "@reduxjs/toolkit";

export const selectAuthState = (state) => state.auth;

export const selectCurrentUser = createSelector(
  [selectAuthState],
  (auth) => auth.user,
);

export const selectIsAuthenticated = createSelector(
  [selectAuthState],
  (auth) => auth.isAuthenticated,
);

export const selectAuthStatus = createSelector(
  [selectAuthState],
  (auth) => auth.status,
);

export const selectAuthError = createSelector(
  [selectAuthState],
  (auth) => auth.error,
);

export const selectIsLoading = createSelector(
  [selectAuthStatus],
  (status) => status === "loading",
);
