import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AlgStatus = 'unlearned' | 'learning' | 'learned';
export type AppTheme = 'default' | 'ocean' | 'sunset' | 'forest' | 'midnight';
export type PracticeMode = 'random' | 'slowest' | 'fastest' | 'longest' | 'shortest' | 'srs' | 'hard_scramble';

export interface SolveRecord {
  id: string;
  caseName: string;
  time: number;
  date: number;
}

export interface SRSData {
  interval: number;
  easeFactor: number;
  nextReviewDate: number;
}

interface AppState {
  progress: Record<string, AlgStatus>;
  favorites: Record<string, boolean>;
  favoriteAlgs: Record<string, string>;
  customAlgs: Record<string, string[]>;
  srs: Record<string, SRSData>;
  history: SolveRecord[];
  settings: {
    cubeColor: string;
    darkMode: boolean;
    showTimer: boolean;
    viewMode: '2D' | '3D';
    appTheme: AppTheme;
    practiceMode: PracticeMode;
  };
  setProgress: (caseName: string, status: AlgStatus) => void;
  toggleFavorite: (caseName: string) => void;
  setFavoriteAlg: (caseName: string, alg: string) => void;
  addCustomAlg: (caseName: string, alg: string) => void;
  removeCustomAlg: (caseName: string, alg: string) => void;
  updateSettings: (settings: Partial<AppState['settings']>) => void;
  addSolve: (solve: Omit<SolveRecord, 'id' | 'date'>) => void;
  clearHistory: () => void;
  importData: (data: string) => boolean;
  exportData: () => string;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      progress: {},
      favorites: {},
      favoriteAlgs: {},
      customAlgs: {},
      srs: {},
      history: [],
      settings: {
        cubeColor: '#ffffff',
        darkMode: true,
        showTimer: true,
        viewMode: '2D',
        appTheme: 'default',
        practiceMode: 'random',
      },
      setProgress: (caseName, status) =>
        set((state) => ({
          progress: { ...state.progress, [caseName]: status },
        })),
      toggleFavorite: (caseName) =>
        set((state) => ({
          favorites: {
            ...state.favorites,
            [caseName]: !state.favorites[caseName],
          },
        })),
      setFavoriteAlg: (caseName, alg) =>
        set((state) => ({
          favoriteAlgs: {
            ...state.favoriteAlgs,
            [caseName]: alg,
          },
        })),
      addCustomAlg: (caseName, alg) =>
        set((state) => {
          const currentAlgs = state.customAlgs[caseName] || [];
          if (currentAlgs.includes(alg)) return state;
          return {
            customAlgs: {
              ...state.customAlgs,
              [caseName]: [...currentAlgs, alg],
            },
          };
        }),
      removeCustomAlg: (caseName, alg) =>
        set((state) => {
          const currentAlgs = state.customAlgs[caseName] || [];
          return {
            customAlgs: {
              ...state.customAlgs,
              [caseName]: currentAlgs.filter(a => a !== alg),
            },
          };
        }),
      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),
      addSolve: (solve) =>
        set((state) => {
          // Calculate SRS update
          const now = Date.now();
          const currentSrs = state.srs[solve.caseName] || { interval: 1, easeFactor: 2.5, nextReviewDate: now };
          
          let quality = 3; // Default good
          if (solve.time < 2000) quality = 5; // Perfect
          else if (solve.time < 3500) quality = 4; // Great
          else if (solve.time > 6000) quality = 1; // Hard
          
          let newInterval = currentSrs.interval;
          let newEaseFactor = currentSrs.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
          if (newEaseFactor < 1.3) newEaseFactor = 1.3;
          
          if (quality < 3) {
            newInterval = 1;
          } else {
            newInterval = Math.round(currentSrs.interval * newEaseFactor);
          }
          
          const nextReviewDate = now + newInterval * 24 * 60 * 60 * 1000;

          return {
            history: [
              ...state.history,
              { ...solve, id: Math.random().toString(36).substring(2, 9), date: now },
            ],
            srs: {
              ...state.srs,
              [solve.caseName]: { interval: newInterval, easeFactor: newEaseFactor, nextReviewDate }
            }
          };
        }),
      clearHistory: () => set({ history: [] }),
      importData: (dataStr) => {
        try {
          const data = JSON.parse(dataStr);
          if (data && typeof data === 'object') {
            set((state) => ({ ...state, ...data }));
            return true;
          }
          return false;
        } catch (e) {
          return false;
        }
      },
      exportData: () => {
        const state = get();
        const exportObj = {
          progress: state.progress,
          favorites: state.favorites,
          favoriteAlgs: state.favoriteAlgs,
          customAlgs: state.customAlgs,
          srs: state.srs,
          history: state.history,
          settings: state.settings
        };
        return JSON.stringify(exportObj);
      }
    }),
    {
      name: 'zbll-storage',
    }
  )
);
