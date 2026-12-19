import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { readStorage, writeStorage } from './hooks';
import { movieGenres } from './services/tmdbApi';

const Context = createContext(null);
export const useApp = () => useContext(Context);

export function AppProvider({ children }) {
  const [saved, setSaved] = useState(() => readStorage('cs-watchlist', []));
  const [favorites, setFavorites] = useState(() => readStorage('cs-favorites', []));
  const [recent, setRecent] = useState(() => readStorage('cs-recent', []));
  const [history, setHistory] = useState(() => readStorage('cs-search', []));
  const [theme, setTheme] = useState(() => readStorage('cs-theme', 'dark'));
  const [toast, setToast] = useState('');
  const [setupOpen, setSetupOpen] = useState(false);
  useEffect(() => { writeStorage('cs-watchlist', saved); }, [saved]);
  useEffect(() => { writeStorage('cs-favorites', favorites); }, [favorites]);
  useEffect(() => { writeStorage('cs-recent', recent); }, [recent]);
  useEffect(() => { writeStorage('cs-search', history); }, [history]);
  useEffect(() => { writeStorage('cs-theme', theme); document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 2600); return () => clearTimeout(timer); }, [toast]);
  const toggle = (list, setter, movie, label) => {
    const exists = list.some(item => item.id === movie.id);
    setter(previous => exists ? previous.filter(item => item.id !== movie.id) : [movie, ...previous]);
    setToast(exists ? 'Removed from ' + label : 'Added to ' + label);
  };
  const viewMovie = useCallback(movie => {
    const entry = { ...movie, genre_ids: movieGenres(movie) };
    setRecent(previous => [entry, ...previous.filter(item => item.id !== movie.id)].slice(0, 40));
  }, []);
  const addSearch = query => setHistory(previous => [query.trim(), ...previous.filter(item => item.toLowerCase() !== query.trim().toLowerCase())].slice(0, 8));
  return <Context.Provider value={{
    saved, favorites, recent, history, theme, toast, setupOpen, setSetupOpen,
    toggleSaved: movie => toggle(saved, setSaved, movie, 'watchlist'),
    toggleFavorite: movie => toggle(favorites, setFavorites, movie, 'favorites'),
    clearRecent: () => setRecent([]), clearHistory: () => setHistory([]), addSearch, viewMovie,
    toggleTheme: () => setTheme(current => current === 'dark' ? 'light' : 'dark')
  }}>{children}</Context.Provider>;
}
