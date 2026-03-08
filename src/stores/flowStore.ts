import { defineStore } from 'pinia';
import { screenSequence, type ScreenKey } from '@/utils/screenMeta';

export const useFlowStore = defineStore('flow', {
  state: () => ({
    currentIndex: 0,
  }),
  getters: {
    currentScreenKey: (state): ScreenKey => screenSequence[state.currentIndex],
    totalScreens: () => screenSequence.length,
    currentPosition(state): number {
      return state.currentIndex + 1;
    },
    isFirst(state): boolean {
      return state.currentIndex === 0;
    },
    isLast(state): boolean {
      return state.currentIndex === screenSequence.length - 1;
    },
  },
  actions: {
    goNext() {
      if (this.currentIndex < screenSequence.length - 1) {
        this.currentIndex += 1;
      }
    },
    goPrevious() {
      if (this.currentIndex > 0) {
        this.currentIndex -= 1;
      }
    },
    jumpTo(screenKey: ScreenKey) {
      const index = screenSequence.indexOf(screenKey);
      if (index >= 0) {
        this.currentIndex = index;
      }
    },
  },
});
