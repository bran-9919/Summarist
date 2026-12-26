import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  AuthModalMode,
  FontSize,
  SubscriptionPlan,
  UserProfile,
} from "../types/book";
import {
  getCurrentUser,
  logoutAccount,
  markAccountFinishedBook,
  toggleAccountSavedBook,
  updateAccountSubscription,
} from "../services/authStorage";

interface AppState {
  user: UserProfile | null;
  isAuthModalOpen: boolean;
  authModalMode: AuthModalMode;
  fontSize: FontSize;
  isSidebarOpen: boolean;
}

const initialState: AppState = {
  user: getCurrentUser(),
  isAuthModalOpen: false,
  authModalMode: "login",
  fontSize: "md",
  isSidebarOpen: false,
};

const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    openAuthModal(state, action: PayloadAction<AuthModalMode | undefined>) {
      state.isAuthModalOpen = true;
      state.authModalMode = action.payload ?? "login";
    },
    closeAuthModal(state) {
      state.isAuthModalOpen = false;
    },
    setAuthModalMode(state, action: PayloadAction<AuthModalMode>) {
      state.authModalMode = action.payload;
    },
    setUser(state, action: PayloadAction<UserProfile | null>) {
      state.user = action.payload;
    },
    logout(state) {
      logoutAccount();
      state.user = null;
    },
    upgradeSubscription(state, action: PayloadAction<SubscriptionPlan>) {
      if (!state.user) return;
      const updated = updateAccountSubscription(state.user.email, action.payload);
      if (updated) state.user = updated;
    },
    toggleSavedBook(state, action: PayloadAction<string>) {
      if (!state.user) return;
      const updated = toggleAccountSavedBook(state.user.email, action.payload);
      if (updated) state.user = updated;
    },
    markBookFinished(state, action: PayloadAction<string>) {
      if (!state.user) return;
      const updated = markAccountFinishedBook(state.user.email, action.payload);
      if (updated) state.user = updated;
    },
    setFontSize(state, action: PayloadAction<FontSize>) {
      state.fontSize = action.payload;
    },
    toggleSidebar(state) {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    closeSidebar(state) {
      state.isSidebarOpen = false;
    },
  },
});

export const {
  openAuthModal,
  closeAuthModal,
  setAuthModalMode,
  setUser,
  logout,
  upgradeSubscription,
  toggleSavedBook,
  markBookFinished,
  setFontSize,
  toggleSidebar,
  closeSidebar,
} = appSlice.actions;

export default appSlice.reducer;
