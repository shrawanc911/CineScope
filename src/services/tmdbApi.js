const BASE = 'https://api.themoviedb.org/3';
const token = (import.meta.env.VITE_TMDB_ACCESS_TOKEN || '').trim();
export const isConfigured = Boolean(token && token !== 'your_tmdb_read_access_token');
const cache = new Map();

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

async function request(path, params = {}, signal) {
  if (!isConfigured) throw new ApiError('Connect your TMDB access token to load movies.', 'CONFIG');
  const url = new URL(BASE + path);
  Object.entries({ language: 'en-US', ...params }).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) url.searchParams.set(key, value);
  });
  const key = url.toString();
  const saved = cache.get(key);
  if (saved && Date.now() - saved.time < 300000) return saved.data;
  let response;
  try {
    response = await fetch(key, {
      signal,
      headers: { Authorization: 'Bearer ' + token, accept: 'application/json' }
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Could not reach TMDB. Check your connection and try again.', 'NETWORK');
  }
  if (response.status === 429) throw new ApiError('TMDB is receiving too many requests. Please try again shortly.', 429);
  if (!response.ok) throw new ApiError(response.status === 404 ? 'Movie not found.' : response.status === 401 ? 'Your TMDB token could not be verified. Check your configuration.' : 'TMDB could not load this content. Please try again.', response.status);
  const data = await response.json();
  if (cache.size > 200) cache.clear();
  cache.set(key, { data, time: Date.now() });
  return data;
}

export const tmdb = {
  list: (name, page = 1, signal) => request({
    trending: '/trending/movie/week', popular: '/movie/popular',
    top: '/movie/top_rated', now: '/movie/now_playing', upcoming: '/movie/upcoming'
  }[name], { page }, signal),
  search: (query, page = 1, signal) => request('/search/movie', { query, page, include_adult: false }, signal),
  people: (query, page = 1, signal) => request('/search/person', { query, page, include_adult: false }, signal),
  genres: signal => request('/genre/movie/list', {}, signal),
  discover: (params, signal) => request('/discover/movie', { include_adult: false, ...params }, signal),
  details: (id, signal) => request('/movie/' + id, {}, signal),
  credits: (id, signal) => request('/movie/' + id + '/credits', {}, signal),
  videos: (id, signal) => request('/movie/' + id + '/videos', {}, signal),
  similar: (id, signal) => request('/movie/' + id + '/similar', {}, signal),
  recommendations: (id, signal) => request('/movie/' + id + '/recommendations', {}, signal)
};

export function imageUrl(path, size = 'w500') {
  return path ? 'https://image.tmdb.org/t/p/' + size + path : '';
}
export const movieYear = movie => (movie?.release_date || '').slice(0, 4) || '—';
export const movieGenres = movie => movie?.genre_ids || movie?.genres?.map(genre => genre.id) || [];
