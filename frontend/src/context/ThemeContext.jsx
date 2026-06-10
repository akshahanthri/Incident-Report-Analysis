import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  const [isLightMode, setIsLightMode] = useState(() => {
    // Check localStorage first
    const saved = localStorage.getItem('isLightMode');
    if (saved !== null) {
      return JSON.parse(saved);
    }
    // Default to dark mode
    return false;
  });

  useEffect(() => {
    localStorage.setItem('isLightMode', JSON.stringify(isLightMode));
    if (isLightMode) {
      document.body.classList.add('light-theme');
      // Also add 'dark' conditionally to html or body based on light mode so Tailwind can respond
      // Actually tailwind uses 'dark' class for dark mode.
      document.documentElement.classList.remove('dark');
    } else {
      document.body.classList.remove('light-theme');
      document.documentElement.classList.add('dark');
    }
  }, [isLightMode]);

  const toggleTheme = () => setIsLightMode(prev => !prev);

  return (
    <ThemeContext.Provider value={{ isLightMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
