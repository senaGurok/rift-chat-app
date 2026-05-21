// RISK: 🟢 LOW
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AppTheme, AccentColor } from '../types';

interface ThemeState {
  theme: AppTheme;
  accent: AccentColor;
  setTheme: (theme: AppTheme) => void;
  setAccent: (accent: AccentColor) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'dark',
      accent: 'violet',
      
      setTheme: (theme) => {
        set({ theme });
        applyTheme(theme);
      },
      
      setAccent: (accent) => {
        set({ accent });
        applyAccent(accent);
      }
    }),
    {
      name: 'rift-theme-storage',
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyTheme(state.theme);
          applyAccent(state.accent);
        }
      }
    }
  )
);

// Helpers to manipulate DOM
const applyTheme = (theme: AppTheme) => {
  const root = document.documentElement;
  root.classList.remove('dark', 'light', 'amoled', 'cyberpunk', 'nature');
  root.classList.add(theme);
  
  // Update Background based on theme
  if (theme === 'amoled') {
    document.body.style.backgroundImage = 'none';
    document.body.style.backgroundColor = '#000000';
  } else if (theme === 'cyberpunk') {
    document.body.style.backgroundImage = 'linear-gradient(45deg, #0f0c29, #302b63, #24243e)';
  } else if (theme === 'nature') {
    document.body.style.backgroundImage = 'linear-gradient(to bottom, #134e5e, #71b280)';
  } else {
    // Reset to default style
    document.body.style.backgroundImage = '';
    document.body.style.backgroundColor = ''; 
  }
};

const applyAccent = (accent: AccentColor) => {
  const colors = {
    violet: '#5865F2',
    blue: '#3b82f6',
    green: '#10b981',
    orange: '#f59e0b',
    pink: '#ec4899'
  };
  
  document.documentElement.style.setProperty('--color-primary', colors[accent]);
  // Note: Since we use Tailwind config for colors, this is a visual approximation helper
  // Real implementation would use CSS variables in Tailwind config.
};