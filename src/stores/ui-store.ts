"use client";

import { create } from "zustand";
import { DEFAULT_LOCALE, type Locale } from "@/i18n";

/** Optional presets when the "new task" sheet is opened from a person or unit. */
export interface TaskDraft {
  teamId?: string;
  departmentId?: string;
  assigneeId?: string;
}

/** Ephemeral UI state (not persisted). */
interface UiState {
  locale: Locale;
  menuOpen: boolean;
  confidentialOpen: boolean;
  demoSwitcherOpen: boolean;
  resetConfirmOpen: boolean;
  reportFormOpen: boolean;
  /** Non-null while the "new task" sheet is open. */
  taskDraft: TaskDraft | null;
  setMenuOpen: (open: boolean) => void;
  setConfidentialOpen: (open: boolean) => void;
  setDemoSwitcherOpen: (open: boolean) => void;
  setResetConfirmOpen: (open: boolean) => void;
  setReportFormOpen: (open: boolean) => void;
  setTaskDraft: (draft: TaskDraft | null) => void;
}

export const useUiStore = create<UiState>((set) => ({
  locale: DEFAULT_LOCALE,
  menuOpen: false,
  confidentialOpen: false,
  demoSwitcherOpen: false,
  resetConfirmOpen: false,
  reportFormOpen: false,
  taskDraft: null,
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  setConfidentialOpen: (confidentialOpen) => set({ confidentialOpen }),
  setDemoSwitcherOpen: (demoSwitcherOpen) => set({ demoSwitcherOpen }),
  setResetConfirmOpen: (resetConfirmOpen) => set({ resetConfirmOpen }),
  setReportFormOpen: (reportFormOpen) => set({ reportFormOpen }),
  setTaskDraft: (taskDraft) => set({ taskDraft }),
}));
