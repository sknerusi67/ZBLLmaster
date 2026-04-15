import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AlgStatus = 'unlearned' | 'learning' | 'learned';
export type AppTheme = 'default' | 'ocean' | 'sunset' | 'forest' | 'midnight';
export type PracticeMode = 'random' | 'slowest' | 'fastest' | 'longest' | 'shortest';

export interface SolveRecord {
  id: string;
  caseName: string;
  time: number;
  date: number;
}

interface AppState {
  progress: Record<string, AlgStatus>;
  favorites: Record<string, boolean>;
  favoriteAlgs: Record<string, string>;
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
  updateSettings: (settings: Partial<AppState['settings']>) => void;
  addSolve: (solve: Omit<SolveRecord, 'id' | 'date'>) => void;
  clearHistory: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      progress: {},
      favorites: {},
      favoriteAlgs: {},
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
      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),
      addSolve: (solve) =>
        set((state) => ({
          history: [
            ...state.history,
            { ...solve, id: Math.random().toString(36).substring(2, 9), date: Date.now() },
          ],
        })),
      clearHistory: () => set({ history: [] }),
    }),
    {
      name: 'zbll-storage',
    }
  )
);
