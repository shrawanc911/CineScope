import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Filter, RotateCcw, Search as SearchIcon, Users } from 'lucide-react';
import { EmptyState, ErrorState, MovieGrid, SearchBar, Skeleton } from './components';
import { useApp } from './context';
import { useDebounce, useResource } from './hooks';
import { GenreCard, genreShortcuts } from './genres';
import { imageUrl, isConfigured, tmdb } from './services/tmdbApi';

const sorts = [['popularity.desc', 'Popularity'], ['vote_average.desc', 'Rating'], ['primary_release_date.desc', 'Release date']];
const languages = [['en', 'English'], ['hi', 'Hindi'], ['es', 'Spanish'], ['fr', 'French'], ['ja', 'Japanese'], ['ko', 'Korean'], ['ta', 'Tamil'], ['te', 'Telugu'], ['de', 'German'], ['it', 'Italian']];

function useGenres() {
  return useResource(signal => isConfigured ? tmdb.genres(signal) : Promise.resolve({ genres: genreShortcuts }), []);
}

export function Pagination({ page, total, onChange }) {
  if (total <= 1) return null;
  return <div className="pagination-custom"><button className="btn-secondary-custom" disabled={page <= 1} onClick={() => onChange(page - 1)}><ArrowLeft size={16}/> Previous</button>
    <span>Page {page} of {Math.min(total, 500)}</span><button className="btn-secondary-custom" disabled={page >= Math.min(total, 500)} onClick={() => onChange(page + 1)}>Next <ArrowRight size={16}/></button></div>;
}

function Filters({ params, update, reset, genres, search = false }) {
  const selected = (params.get('genre') || '').split('|').filter(Boolean);
  function toggleGenre(id) {
    const next = selected.includes(String(id)) ? selected.filter(item => item !== String(id)) : [...selected, String(id)];
    update({ genre: next.join('|') });
  }
  return <section className="filter-panel"><div className="filter-head"><h2><Filter size={18}/> Filters</h2><button className="plain-button" onClick={reset}><RotateCcw size={15}/> Reset filters</button></div>
    <div className="filter-fields">
      <label>Release year<input type="number" min="1870" max="2100" placeholder="Any year" value={params.get('year') || ''} onChange={e => update({ year: e.target.value })}/></label>
      <label>Minimum rating<select value={params.get('rating') || ''} onChange={e => update({ rating: e.target.value })}><option value="">Any rating</option>{[5, 6, 7, 8, 9].map(n => <option key={n} value={n}>{n}+ / 10</option>)}</select></label>
      {!search && <label>Language<select value={params.get('language') || ''} onChange={e => update({ language: e.target.value })}><option value="">Any language</option>{languages.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>}
      <label>Sort by<select value={params.get('sort') || 'popularity.desc'} onChange={e => update({ sort: e.target.value })}>{sorts.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
    </div>
    <div className="genre-filter"><span>Genres</span><div className="chips">{genres.map(genre => <button key={genre.id} className={'chip ' + (selected.includes(String(genre.id)) ? 'chip-active' : '')} aria-pressed={selected.includes(String(genre.id))} onClick={() => toggleGenre(genre.id)}>{genre.name}</button>)}</div></div>
  </section>;
}

function useQueryParams() {
  const [params, setParams] = useSearchParams();
  function update(changes, keepPage = false) {
    const next = new URLSearchParams(params);
    if (!keepPage) next.delete('page');
    Object.entries(changes).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key));
    setParams(next);
  }
  return [params, update, setParams];
}

export function Explore() {
  const [params, update, setParams] = useQueryParams();
  const genres = useGenres();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const collection = params.get('collection');
  const validCollection = ['trending', 'popular', 'top', 'now', 'upcoming'].includes(collection);
  const key = params.toString();
  const { data, loading, error } = useResource(signal => {
    if (validCollection && !['genre','year','rating','language','sort','cast'].some(k => params.get(k))) return tmdb.list(collection, page, signal);
    return tmdb.discover({
      page, with_genres: params.get('genre'), primary_release_year: params.get('year'),
      'vote_average.gte': params.get('rating'), with_original_language: params.get('language'),
      with_cast: params.get('cast'), sort_by: params.get('sort') || 'popularity.desc'
    }, signal);
  }, [key]);
  function reset() { setParams({}); }
  return <main className="page-shell inner-page"><div className="page-intro"><div className="kicker">DISCOVERY</div><h1>{validCollection ? ({ trending: 'Trending this week', popular: 'Popular movies', top: 'Top rated movies', now: 'Now playing', upcoming: 'Upcoming releases' }[collection]) : 'Explore movies'}</h1><p>Find your next watch with filters built around your taste.</p></div>
    <Filters params={params} update={changes => update({ ...changes, collection: '' })} reset={reset} genres={genres.data?.genres || []}/>
    {params.get('cast') && <button className="chip chip-active cast-filter" onClick={() => update({ cast: '' })}>Actor filter ×</button>}
    <div className="results-heading"><h2>Movie results</h2>{data && <span>{data.total_results?.toLocaleString()} movies</span>}</div>
    {loading ? <Skeleton/> : error ? <ErrorState error={error}/> : data?.results?.length ? <><MovieGrid movies={data.results}/><Pagination page={page} total={data.total_pages} onChange={n => update({ page: n }, true)}/></> : <EmptyState title="No movies found">Try changing your filters.</EmptyState>}
  </main>;
}

export function SearchPage() {
  const [params, update, setParams] = useQueryParams();
  const { history, clearHistory } = useApp();
  const genres = useGenres();
  const query = params.get('q') || '';
  const term = useDebounce(query);
  const type = params.get('type') || 'movies';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const key = params.toString();
  const { data, loading, error } = useResource(signal => !term.trim() ? Promise.resolve(null) : type === 'people' ? tmdb.people(term, page, signal) : tmdb.search(term, page, signal), [term, page, type]);
  const results = useMemo(() => {
    let list = [...(data?.results || [])];
    if (type === 'people') return list;
    const selected = (params.get('genre') || '').split('|').filter(Boolean).map(Number);
    if (selected.length) list = list.filter(movie => selected.every(id => movie.genre_ids?.includes(id)));
    if (params.get('year')) list = list.filter(movie => movie.release_date?.startsWith(params.get('year')));
    if (params.get('rating')) list = list.filter(movie => movie.vote_average >= Number(params.get('rating')));
    const sort = params.get('sort') || 'popularity.desc';
    const field = sort === 'vote_average.desc' ? 'vote_average' : sort === 'primary_release_date.desc' ? 'release_date' : 'popularity';
    return list.sort((a, b) => (b[field] || 0) > (a[field] || 0) ? 1 : (b[field] || 0) < (a[field] || 0) ? -1 : 0);
  }, [data, key, type]);
  return <main className="page-shell inner-page"><div className="page-intro"><div className="kicker">SEARCH</div><h1>Search CineScope</h1><p>Find movies and the people behind them.</p></div>
    <SearchBar key={query} initial={query} large/>
    <div className="tabs"><button className={type === 'movies' ? 'tab active' : 'tab'} onClick={() => update({ type: '' })}><SearchIcon size={16}/> Movies</button>
      <button className={type === 'people' ? 'tab active' : 'tab'} onClick={() => update({ type: 'people' })}><Users size={16}/> People</button></div>
    {!query && <section className="content-section"><div className="results-heading"><h2>Recent searches</h2>{history.length > 0 && <button className="plain-button" onClick={clearHistory}>Clear history</button>}</div>
      {history.length ? <div className="chips">{history.map(item => <button className="chip" key={item} onClick={() => setParams({ q: item })}>{item}</button>)}</div> : <p className="muted">Your searches will appear here.</p>}</section>}
    {query && type === 'movies' && <Filters search params={params} update={update} reset={() => setParams({ q: query })} genres={genres.data?.genres || []}/>}
    {query && <><div className="results-heading"><h2>Results for “{query}”</h2>{data && <span>{data.total_results?.toLocaleString()} matches</span>}</div>
      {type === 'movies' && <p className="muted small-note">Filters and sorting apply to the current TMDB search page.</p>}
      {loading ? <Skeleton/> : error ? <ErrorState error={error}/> : !results.length ? <EmptyState title="No matching results">Try another search or adjust your filters.</EmptyState> : <>
        {type === 'people' ? <div className="people-grid">{results.map(person => <Link key={person.id} className="person-card" to={'/explore?cast=' + person.id}>
          {person.profile_path ? <img src={imageUrl(person.profile_path, 'w185')} alt="" loading="lazy"/> : <span className="person-placeholder"><Users size={24}/></span>}
          <span><strong>{person.name}</strong><small>{person.known_for_department}</small></span></Link>)}</div> : <MovieGrid movies={results}/>}
        <Pagination page={page} total={data?.total_pages || 1} onChange={n => update({ page: n }, true)}/>
      </>}
    </>}
  </main>;
}

export function Genres() {
  const { data, loading, error } = useGenres();
  return <main className="page-shell inner-page"><div className="page-intro"><div className="kicker">COLLECTIONS</div><h1>Explore by genre</h1><p>Choose a genre to discover movies that match your mood.</p></div>
    {loading ? <Skeleton/> : error ? <ErrorState error={error}/> : <div className="genre-grid full-genres">{(data?.genres || []).map(genre => <GenreCard key={genre.id} genre={genre}/>)}</div>}
  </main>;
}
