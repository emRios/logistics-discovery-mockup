import { defineStore } from 'pinia';
import { messages } from '@/i18n/es';
import {
  createEmptyDraft,
  discoveryEntryTypes,
  requiredFieldsByType,
  type DiscoveryEntryRow,
  type DiscoveryErrors,
  type DiscoveryEntryType,
} from '@/types/discovery';
import type { ScreenKey } from '@/utils/screenMeta';
import { createDiscoveryEntry, fetchRecentDiscoveryEntries } from '@/services/discoveryService';
import { hasSupabaseCredentials } from '@/services/supabaseClient';

export const useDiscoveryStore = defineStore('discovery', {
  state: () => ({
    selectedEntryType: discoveryEntryTypes[0] as DiscoveryEntryType,
    draft: createEmptyDraft(),
    errors: {} as DiscoveryErrors,
    feedback: {
      kind: null,
      message: '',
    } as { kind: 'success' | 'error' | null; message: string },
    recentEntries: [] as DiscoveryEntryRow[],
    isSaving: false,
    isLoadingRecent: false,
  }),
  actions: {
    async initialize(sessionId: string) {
      if (!sessionId || !hasSupabaseCredentials) {
        return;
      }

      await this.loadRecentEntries(sessionId);
    },
    setEntryType(entryType: DiscoveryEntryType) {
      this.selectedEntryType = entryType;
      this.resetForm();
    },
    resetForm() {
      this.draft = createEmptyDraft();
      this.errors = {};
      this.feedback = { kind: null, message: '' };
    },
    validateForm() {
      const requiredFields = requiredFieldsByType[this.selectedEntryType];
      const errors: DiscoveryErrors = {};

      requiredFields.forEach((fieldName) => {
        if (!this.draft[fieldName].trim()) {
          errors[fieldName] = messages.discovery.validationMessage;
        }
      });

      this.errors = errors;
      return Object.keys(errors).length === 0;
    },
    async saveEntry(sessionId: string, screen: ScreenKey, createdAt = new Date().toISOString()) {
      if (!this.validateForm()) {
        this.feedback = {
          kind: 'error',
          message: messages.discovery.validationMessage,
        };
        return false;
      }

      if (!hasSupabaseCredentials) {
        this.feedback = {
          kind: 'error',
          message: messages.discovery.errorMessage,
        };
        return false;
      }

      this.isSaving = true;
      try {
        const savedEntry = await createDiscoveryEntry({
          ...this.draft,
          session_id: sessionId,
          screen,
          entry_type: this.selectedEntryType,
          created_at: createdAt,
        });

        this.recentEntries = [savedEntry, ...this.recentEntries].slice(0, 6);
        this.draft = createEmptyDraft();
        this.errors = {};
        this.feedback = {
          kind: 'success',
          message: messages.discovery.successMessage,
        };
        return true;
      } catch {
        this.feedback = {
          kind: 'error',
          message: messages.discovery.errorMessage,
        };
        return false;
      } finally {
        this.isSaving = false;
      }
    },
    async loadRecentEntries(sessionId: string) {
      this.isLoadingRecent = true;
      try {
        this.recentEntries = await fetchRecentDiscoveryEntries(sessionId);
      } catch {
        this.recentEntries = [];
      } finally {
        this.isLoadingRecent = false;
      }
    },
  },
});
