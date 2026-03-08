import { defineStore } from 'pinia';
import { sessionStorageKey } from '@/utils/screenMeta';
import { generateUuid } from '@/utils/uuid';

export const useSessionStore = defineStore('session', {
  state: () => ({
    sessionId: '',
  }),
  actions: {
    ensureSession() {
      if (this.sessionId) {
        return this.sessionId;
      }

      const storedValue = localStorage.getItem(sessionStorageKey);
      if (storedValue) {
        this.sessionId = storedValue;
        return storedValue;
      }

      const sessionId = generateUuid();
      localStorage.setItem(sessionStorageKey, sessionId);
      this.sessionId = sessionId;
      return sessionId;
    },
    clearSession() {
      localStorage.removeItem(sessionStorageKey);
      this.sessionId = '';
    },
  },
});
