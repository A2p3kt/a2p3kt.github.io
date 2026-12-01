import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const THEMES = [
  { id: 'light', label: 'Light', icon: 'fa-sun', description: 'Editorial Minimalism' },
  { id: 'dark', label: 'Dark', icon: 'fa-moon', description: 'Midnight / Low-Light' },
  { id: 'retro', label: 'Retro', icon: 'fa-radio', description: 'Vintage Nostalgia' },
  { id: 'cyberpunk', label: 'Cyber', icon: 'fa-microchip', description: 'Dystopian Futurism' },
  { id: 'glass', label: 'Glass', icon: 'fa-droplet', description: 'Liquid & Translucent' },
  { id: 'brutalism', label: 'Brutal', icon: 'fa-cube', description: 'Raw & Bold' },
];

const DARK_THEMES = new Set(['dark', 'cyberpunk']);

function safeRead() {
  try {
    return localStorage.getItem('theme');
  } catch {
    return null;
  }
}

function safeStore(value) {
  try {
    localStorage.setItem('theme', value);
  } catch {
    // Storage blocked (private mode): the theme still applies for this visit.
  }
}

function getInitialTheme() {
  const stored = safeRead();
  if (stored && THEMES.some((t) => t.id === stored)) return stored;
  // First visit: follow the device's light/dark preference.
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// Resolve any CSS colour (including oklch) to rgb for <meta name="theme-color">.
function toRgb(color) {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return color;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}

function applyTheme(theme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.classList.toggle('dark', DARK_THEMES.has(theme));
  root.style.colorScheme = DARK_THEMES.has(theme) ? 'dark' : 'light';

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
    if (bg) meta.setAttribute('content', toRgb(bg));
  }
}

const ThemeContext = createContext(undefined);

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme);

  const setTheme = useCallback((newTheme) => {
    safeStore(newTheme);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof document.startViewTransition === 'function' && !reduceMotion) {
      // Apply the attribute inside the transition so the browser cross-fades old → new.
      document.startViewTransition(() => {
        applyTheme(newTheme);
        setThemeState(newTheme);
      });
    } else {
      setThemeState(newTheme);
    }
  }, []);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export { THEMES };
