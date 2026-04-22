/* ============================================================
   EXPLANATION: ThemeContext.jsx implements dark/light mode globally.
   
   This is the second required Context API implementation.
   
   How it works:
   1. Stores theme ('dark' | 'light') in state
   2. Persists preference in localStorage so it survives page refresh
   3. Applies 'data-theme' attribute to <html> element
   4. CSS variables in index.css change based on data-theme value
   5. Any component can call toggleTheme() to switch modes
   
   Why on <html> not <body>:
   Setting the attribute on the root <html> element ensures ALL
   CSS variables cascade to every single element in the page.
   ============================================================ */

import { createContext, useContext, useState, useEffect } from 'react';

// 1. Create the context
const ThemeContext = createContext(null);

// 2. Provider component
export const ThemeProvider = ({ children }) => {
  // Initialize from localStorage, default to 'dark'
  const [theme, setTheme] = useState(
    localStorage.getItem('stockTheme') || 'dark'
  );

  // Apply data-theme attribute whenever theme changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('stockTheme', theme);
  }, [theme]);

  // Toggle between dark and light
  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// 3. Custom hook
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used inside a ThemeProvider');
  }
  return context;
};

export default ThemeContext;
