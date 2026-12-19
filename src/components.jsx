import React, { memo, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowRight, Bookmark, Check, ChevronLeft, ChevronRight, Clapperboard, Film, Heart, Menu, Moon, Search as SearchIcon, Settings2, Star, Sun, X } from 'lucide-react';
import { useApp } from './context';
import { useDebounce, useResource } from './hooks';
import { imageUrl, isConfigured, movieYear, tmdb } from './services/tmdbApi';

export function Brand() {
  return <Link to="/" className="brand" aria-label="CineScope home"><span className="brand-mark"><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M24 10.5a11 11 0 1 0 0 15" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round"/><path d="m17 13 9 5-9 5z" fill="currentColor"/></svg></span><span>Cine<span className="brand-accent">Scope</span></span></Link>;
}

export function SearchBar({ initial = '', large = false }) {
  const [value, setValue] = useState(initial);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const term = useDebounce(value.trim());
  const navigate = useNavigate();
  const { addSearch } = useApp();
  const location = useLocation();
  useEffect(() => { setValue(initial); setOpen(false); }, [initial, location.pathname]);
  const { data, loading } = useResource(signal => open && term.length >= 2 && isConfigured ? tmdb.search(term, 1, signal) : Promise.resolve(null), [term, open]);
  const results = open && term === value.trim() ? (data?.results || []).slice(0, 5) : [];
  function submit(event) {
    event?.preventDefault();
    if (!value.trim()) return;
    if (active >= 0 && results[active]) { addSearch(value); navigate('/movie/' + results[active].id); }
    else { addSearch(value); navigate('/search?q=' + encodeURIComponent(value.trim())); }
    setOpen(false); setActive(-1);
  }
  function select(movie) { addSearch(value); navigate('/movie/' + movie.id); setOpen(false); setActive(-1); }
  return <div className={'search-wrap ' + (large ? 'search-large' : '')}>
    <form className="search-box" onSubmit={submit}>
      <SearchIcon size={19} aria-hidden="true"/>
      <input aria-label="Search movies" placeholder="Search movies..." value={value} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 140)}
        onChange={event => { setValue(event.target.value); setOpen(true); setActive(-1); }}
        onKeyDown={event => {
          if (event.key === 'Escape') { setOpen(false); setActive(-1); }
          if (event.key === 'ArrowDown' && results.length) { event.preventDefault(); setOpen(true); setActive(i => Math.min(i + 1, results.length - 1)); }
          if (event.key === 'ArrowUp') { event.preventDefault(); setActive(i => Math.max(i - 1, -1)); }
        }}/>
      {value && <button type="button" className="icon-button clear-search" aria-label="Clear search" onClick={() => { setValue(''); setActive(-1); }}><X size={15}/></button>}
    </form>
    {open && value.trim().length >= 2 && isConfigured && <div className="suggestions">
      {loading && <div className="suggestion-note">Searching…</div>}
      {!loading && !results.length && <div className="suggestion-note">No suggestions found</div>}
      {results.map((movie, index) => <button type="button" key={movie.id} className={active === index ? 'suggestion selected' : 'suggestion'} onMouseDown={e => e.preventDefault()} onClick={() => select(movie)}>
        {movie.poster_path ? <img src={imageUrl(movie.poster_path, 'w92')} alt=""/> : <span className="suggestion-placeholder"><Film size={18}/></span>}
        <span>{movie.title}<small>{movieYear(movie)}</small></span>
      </button>)}
      {results.length > 0 && <button className="all-results" onMouseDown={e => e.preventDefault()} onClick={() => { addSearch(value); navigate('/search?q=' + encodeURIComponent(value.trim())); setOpen(false); }}>View all results <ArrowRight size={15}/></button>}
    </div>}
  </div>;
}

export function Navbar() {
  const { theme, toggleTheme } = useApp();
  const [menu, setMenu] = useState(false);
  const location = useLocation();
  useEffect(() => setMenu(false), [location.pathname]);
  const links = [['/', 'Home'], ['/explore', 'Explore'], ['/genres', 'Genres'], ['/watchlist', 'Watchlist']];
  return <header className="site-header"><div className="nav-inner">
    <Brand/>
    <nav className={'main-nav ' + (menu ? 'nav-open' : '')} aria-label="Main navigation">
      {links.map(([path, label]) => <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>{label}</NavLink>)}
      <div className="mobile-search"><SearchBar/></div>
    </nav>
    <div className="nav-actions"><div className="desktop-search"><SearchBar/></div>
      <button className="icon-button theme-button" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title="Toggle theme">{theme === 'dark' ? <Sun size={19}/> : <Moon size={19}/>}</button>
      <button className="icon-button menu-button" onClick={() => setMenu(!menu)} aria-label="Toggle navigation" aria-expanded={menu}>{menu ? <X size={20}/> : <Menu size={20}/>}</button>
    </div>
  </div></header>;
}

export function Modal({ title, children, onClose, wide = false }) {
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const closeHandler = useRef(onClose);
  closeHandler.current = onClose;
  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    const handle = event => {
      if (event.key === 'Escape') closeHandler.current();
      if (event.key === 'Tab') {
        const items = [...(dialogRef.current?.querySelectorAll('a[href], button:not([disabled]), iframe, input, select, [tabindex="0"]') || [])];
        if (!items.length) return;
        if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus(); }
        else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus(); }
      }
    };
    document.addEventListener('keydown', handle);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', handle); document.body.style.overflow = overflow; previous?.focus?.(); };
  }, []);
  return <div className="modal-backdrop-custom" onMouseDown={onClose}><section ref={dialogRef} role="dialog" aria-modal="true" aria-label={title} className={'dialog ' + (wide ? 'dialog-wide' : '')} onMouseDown={e => e.stopPropagation()}>
    <div className="dialog-head"><h2>{title}</h2><button ref={closeRef} className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={20}/></button></div>{children}
  </section></div>;
}

export function GlobalOverlays() {
  const { setupOpen, setSetupOpen, toast } = useApp();
  const [top, setTop] = useState(false);
  useEffect(() => { const update = () => setTop(window.scrollY > 650); window.addEventListener('scroll', update); return () => window.removeEventListener('scroll', update); }, []);
  return <>
    {setupOpen && <Modal title="Connect to TMDB" onClose={() => setSetupOpen(false)}>
      <p className="muted">CineScope loads movie information directly from TMDB. Add your free API Read Access Token to enable live discovery.</p>
      <ol className="setup-steps"><li>Create an account at <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noreferrer">TMDB API settings ↗</a> and request developer access.</li><li>Copy <strong>.env.example</strong> to <strong>.env.local</strong> in the project root.</li><li>Set <code>VITE_TMDB_ACCESS_TOKEN</code> to your API Read Access Token, then restart Vite.</li></ol>
      <button className="btn-primary-custom" onClick={() => setSetupOpen(false)}>Got it <Check size={17}/></button>
    </Modal>}
    {toast && <div className="toast-custom" role="status"><Check size={16}/>{toast}</div>}
    {top && <button className="back-top icon-button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><ArrowDown size={19}/></button>}
  </>;
}

export const MovieCard = memo(function MovieCard({ movie }) {
  const { saved, favorites, toggleSaved, toggleFavorite } = useApp();
  const isSaved = saved.some(item => item.id === movie.id);
  const isFavorite = favorites.some(item => item.id === movie.id);
  return <article className="movie-card">
    <div className="poster-wrap">
      <Link to={'/movie/' + movie.id} className="poster-link" aria-label={'View ' + movie.title}>
        {movie.poster_path ? <img src={imageUrl(movie.poster_path)} alt={movie.title + ' poster'} loading="lazy"/> : <span className="poster-placeholder"><Clapperboard size={32}/>No poster</span>}
      </Link>
      <div className="card-actions">
        <button className={isFavorite ? 'card-action chosen' : 'card-action'} onClick={() => toggleFavorite(movie)} aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'} title="Favorite"><Heart size={16} fill={isFavorite ? 'currentColor' : 'none'}/></button>
        <button className={isSaved ? 'card-action chosen' : 'card-action'} onClick={() => toggleSaved(movie)} aria-label={isSaved ? 'Remove from watchlist' : 'Add to watchlist'} title="Watchlist"><Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'}/></button>
      </div>
    </div>
    <Link className="movie-title" to={'/movie/' + movie.id}>{movie.title}</Link>
    <div className="movie-meta"><span>{movieYear(movie)}</span><span className="rating"><Star size={13} fill="currentColor"/>{movie.vote_average > 0 ? movie.vote_average.toFixed(1) : '—'}</span></div>
  </article>;
});

export function Skeleton({ count = 6 }) {
  return <div className="movie-grid skeleton-grid" aria-label="Loading movies" aria-busy="true">{Array.from({ length: count }, (_, i) => <div key={i}><div className="skeleton skeleton-poster"/><div className="skeleton skeleton-line"/><div className="skeleton skeleton-line short"/></div>)}</div>;
}
export function EmptyState({ title, children, action }) {
  return <div className="empty-state"><span className="empty-icon"><Film size={24}/></span><h3>{title}</h3><div className="muted">{children}</div>{action}</div>;
}
export function ErrorState({ error }) {
  const { setSetupOpen } = useApp();
  if (error?.status === 'CONFIG') return <EmptyState title="Connect TMDB to explore movies" action={<button className="btn-primary-custom" onClick={() => setSetupOpen(true)}><Settings2 size={16}/> Setup guide</button>}>A free TMDB token is needed to load live movie information.</EmptyState>;
  return <EmptyState title="Couldn’t load this collection" action={<button className="btn-secondary-custom" onClick={() => window.location.reload()}>Try again</button>}>{error?.message || 'Check your connection and try again.'}</EmptyState>;
}
export function MovieGrid({ movies = [] }) {
  return <div className="row g-3 movie-results-grid">{movies.map(movie => <div className="col-6 col-sm-4 col-md-3 col-xl-2" key={movie.id}><MovieCard movie={movie}/></div>)}</div>;
}
export function MovieRow({ title, subtitle, movies = [], loading, error, to, children }) {
  const ref = useRef(null);
  if (!loading && !error && !movies.length && !children) return null;
  function scroll(direction) { ref.current?.scrollBy({ left: direction * ref.current.clientWidth * .8, behavior: 'smooth' }); }
  return <section className="content-section"><div className="section-heading"><div><h2><span className="heading-line"/>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
    <div className="section-controls">{to && <Link className="text-link" to={to}>View all <ArrowRight size={15}/></Link>}
      <button className="icon-button" onClick={() => scroll(-1)} aria-label={'Scroll ' + title + ' left'}><ChevronLeft size={18}/></button>
      <button className="icon-button" onClick={() => scroll(1)} aria-label={'Scroll ' + title + ' right'}><ChevronRight size={18}/></button></div>
    </div>{children}{loading ? <Skeleton/> : error ? <ErrorState error={error}/> : !movies.length ? <EmptyState title="No movies found">Try another genre.</EmptyState> : <div className="movie-row" ref={ref}>{movies.map(movie => <MovieCard key={movie.id} movie={movie}/>)}</div>}
  </section>;
}

export function Footer() {
  return <footer className="site-footer"><div className="footer-inner"><div><Brand/><p>Discover movies worth talking about.</p></div><div className="attribution" aria-label="About and credits"><img className="tmdb-wordmark" src="/tmdb-logo.svg" alt="TMDB"/><span>This product uses the TMDB API but is not endorsed or certified by TMDB.</span><a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">Visit TMDB ↗</a></div></div></footer>;
}
