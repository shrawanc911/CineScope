import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bookmark, CalendarDays, Clock, Heart, Languages, Play, Star, Users } from 'lucide-react';
import { EmptyState, ErrorState, MovieRow, Skeleton } from './components';
import { useApp } from './context';
import { useResource } from './hooks';
import { chooseTrailer, TrailerModal } from './home';
import { imageUrl, movieYear, tmdb } from './services/tmdbApi';

export default function MovieDetails() {
  const { id } = useParams();
  const { saved, favorites, toggleSaved, toggleFavorite, viewMovie } = useApp();
  const [video, setVideo] = useState(null);
  const { data, loading, error } = useResource(async signal => {
    if (!/^\d+$/.test(id)) throw Object.assign(new Error('Movie not found.'), { status: 404 });
    const [details, credits, videos, similar, recommendations] = await Promise.allSettled([
      tmdb.details(id, signal), tmdb.credits(id, signal), tmdb.videos(id, signal),
      tmdb.similar(id, signal), tmdb.recommendations(id, signal)
    ]);
    if (details.status === 'rejected') throw details.reason;
    const value = result => result.status === 'fulfilled' ? result.value : null;
    return { movie: details.value, credits: value(credits), videos: value(videos), similar: value(similar), recommendations: value(recommendations) };
  }, [id]);
  const movie = data?.movie;
  useEffect(() => { if (movie) viewMovie(movie); }, [movie, viewMovie]);
  const genreId = movie?.genres?.[0]?.id;
  const genre = useResource(signal => genreId ? tmdb.discover({ with_genres: genreId, sort_by: 'popularity.desc' }, signal) : Promise.resolve(null), [genreId]);
  if (loading) return <main className="page-shell inner-page"><Skeleton/></main>;
  if (error?.status === 404) return <main className="page-shell inner-page"><EmptyState title="Movie not found" action={<Link to="/explore" className="btn-primary-custom">Explore movies</Link>}>This movie may have been removed from TMDB.</EmptyState></main>;
  if (error || !movie) return <main className="page-shell inner-page"><ErrorState error={error}/></main>;
  const trailer = chooseTrailer(data.videos);
  const director = data.credits?.crew?.filter(person => person.job === 'Director').map(person => person.name).join(', ');
  const cast = (data.credits?.cast || []).slice(0, 12);
  const seen = new Set([movie.id]);
  const unique = list => (list || []).filter(item => { if (seen.has(item.id)) return false; seen.add(item.id); return true; });
  const similar = unique(data.similar?.results);
  const recommended = unique(data.recommendations?.results);
  const more = unique(genre.data?.results);
  const isSaved = saved.some(item => item.id === movie.id);
  const isFavorite = favorites.some(item => item.id === movie.id);
  return <main className="page-shell inner-page detail-page">
    <section className="detail-hero" style={movie.backdrop_path ? { backgroundImage: 'linear-gradient(90deg, rgba(12,13,24,.96), rgba(12,13,24,.55)), linear-gradient(0deg, #10121d, transparent 75%), url(' + imageUrl(movie.backdrop_path, 'original') + ')' } : undefined}>
      {movie.poster_path && <img className="detail-poster" src={imageUrl(movie.poster_path)} alt={movie.title + ' poster'}/>}
      <div className="detail-copy"><div className="kicker">MOVIE DETAILS</div><h1>{movie.title}</h1>
        {movie.tagline && <p className="tagline">{movie.tagline}</p>}
        <div className="detail-meta"><span className="rating"><Star size={16} fill="currentColor"/> {movie.vote_average?.toFixed(1)} / 10</span><span>{movie.vote_count?.toLocaleString()} votes</span>
          <span><CalendarDays size={16}/> {movie.release_date || movieYear(movie)}</span>{movie.runtime > 0 && <span><Clock size={16}/> {movie.runtime} min</span>}
          <span><Languages size={16}/> {movie.original_language?.toUpperCase()}</span></div>
        <div className="chips">{movie.genres?.map(item => <Link className="chip" key={item.id} to={'/explore?genre=' + item.id}>{item.name}</Link>)}</div>
        <p className="overview">{movie.overview || 'No overview is available.'}</p>
        {director && <p className="detail-info"><strong>Director</strong> {director}</p>}
        {!!movie.production_companies?.length && <p className="detail-info"><strong>Production</strong> {movie.production_companies.map(item => item.name).join(', ')}</p>}
        <div className="hero-actions">{trailer && <button className="btn-primary-custom" onClick={() => setVideo(trailer)}><Play size={17} fill="currentColor"/> Watch trailer</button>}
          <button className="btn-secondary-custom" onClick={() => toggleFavorite(movie)}><Heart size={17} fill={isFavorite ? 'currentColor' : 'none'}/> {isFavorite ? 'Favorited' : 'Favorite'}</button>
          <button className="btn-secondary-custom" onClick={() => toggleSaved(movie)}><Bookmark size={17} fill={isSaved ? 'currentColor' : 'none'}/> {isSaved ? 'In watchlist' : 'Watchlist'}</button></div>
      </div>
    </section>
    {cast.length > 0 && <section className="content-section"><div className="section-heading"><h2><span className="heading-line"/>Top cast</h2></div>
      <div className="cast-row">{cast.map(person => <article className="cast-card" key={person.credit_id || person.id}>
        {person.profile_path ? <img src={imageUrl(person.profile_path, 'w185')} alt="" loading="lazy"/> : <span className="cast-placeholder"><Users size={24}/></span>}
        <strong>{person.name}</strong><small>{person.character}</small>
      </article>)}</div></section>}
    <MovieRow title="Similar movies" movies={similar}/>
    <MovieRow title="Recommended for you" movies={recommended}/>
    <MovieRow title="More from this genre" movies={more}/>
    {video && <TrailerModal video={video} onClose={() => setVideo(null)}/>}
  </main>;
}
