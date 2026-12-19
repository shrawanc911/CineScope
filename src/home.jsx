import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clapperboard, Compass, Play, Settings2, Sparkles, Star } from 'lucide-react';
import { useApp } from './context';
import { useResource } from './hooks';
import { ErrorState, Modal, MovieRow } from './components';
import { GenreCard, genreShortcuts } from './genres';
import { imageUrl, isConfigured, movieYear, tmdb } from './services/tmdbApi';

export function TrailerModal({ video, onClose }) {
  return <Modal title="Movie trailer" onClose={onClose} wide>
    <div className="video-frame"><iframe title="YouTube movie trailer" src={'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(video.key) + '?autoplay=1'} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/></div>
  </Modal>;
}
export function chooseTrailer(data) {
  const videos = (data?.results || []).filter(item => item.site === 'YouTube' && item.type === 'Trailer');
  return videos.find(item => item.official) || videos[0];
}
function Hero({ movie, genres }) {
  const { setSetupOpen } = useApp();
  const [video, setVideo] = useState(null);
  const [notice, setNotice] = useState('');
  async function playTrailer() {
    try { const found = chooseTrailer(await tmdb.videos(movie.id)); if (found) setVideo(found); else setNotice('No YouTube trailer is available for this movie.'); }
    catch { setNotice('The trailer could not be loaded. Please try again.'); }
  }
  const genreNames = (movie?.genre_ids || []).slice(0, 2).map(id => genres?.find(item => item.id === id)?.name).filter(Boolean);
  const style = movie?.backdrop_path ? { backgroundImage: 'linear-gradient(90deg, rgba(12,13,24,.97) 0%, rgba(16,16,30,.88) 32%, rgba(16,16,30,.25) 72%, rgba(16,16,30,.12) 100%), linear-gradient(0deg, rgba(11,13,20,.55), transparent 45%), url(' + imageUrl(movie.backdrop_path, 'original') + ')' } : undefined;
  return <section className={'hero ' + (style ? 'hero-movie' : 'hero-art')} style={style}>
    <div className="hero-content">
      <div className="hero-eyebrow"><span className="eyebrow-icon"><Sparkles size={14}/></span>{movie ? 'FEATURED THIS WEEK' : 'YOUR MOVIE DISCOVERY HUB'}</div>
      {movie ? <>
        <h1>{movie.title}</h1>
        <div className="hero-meta"><span className="rating"><Star size={15} fill="currentColor"/>{movie.vote_average?.toFixed(1) || '—'}</span><span>{movieYear(movie)}</span>{genreNames.map(name => <span className="genre-pill" key={name}>{name}</span>)}</div>
        <p>{movie.overview || 'Explore the details of this featured movie.'}</p>
        <div className="hero-actions"><button className="btn-primary-custom" onClick={playTrailer}><Play size={17} fill="currentColor"/> Watch trailer</button><Link className="btn-secondary-custom" to={'/movie/' + movie.id}>More details <ArrowRight size={17}/></Link></div>
      </> : <>
        <h1>Discover your next<br/><span>favorite movie.</span></h1>
        <p>Explore a universe of movies, find your next watch, and keep all your favorites in one place.</p>
        <div className="hero-actions"><Link className="btn-primary-custom" to="/explore"><Compass size={18}/> Explore movies <ArrowRight size={16}/></Link>
          {isConfigured ? <Link className="btn-secondary-custom" to="/genres">Browse genres</Link> : <button className="btn-secondary-custom" onClick={() => setSetupOpen(true)}><Settings2 size={17}/> Connect TMDB</button>}</div>
      </>}
      {notice && <p role="status" className="hero-notice">{notice}</p>}
    </div>
    {!movie && <div className="hero-art-caption"><span/> CINEMATIC UNIVERSE</div>}
    {video && <TrailerModal video={video} onClose={() => setVideo(null)}/>}
  </section>;
}

function HomeRow({ kind, title, subtitle }) {
  const { data, loading, error } = useResource(signal => tmdb.list(kind, 1, signal), [kind]);
  return <MovieRow title={title} subtitle={subtitle} movies={data?.results || []} loading={loading} error={error} to={'/explore?collection=' + kind}/>;
}

function Preferences() {
  const { recent } = useApp();
  const ids = React.useMemo(() => {
    const counts = new Map();
    recent.forEach(movie => (movie.genre_ids || []).forEach(id => counts.set(id, (counts.get(id) || 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([id]) => id);
  }, [recent]);
  const key = ids.join('|');
  const { data, loading, error } = useResource(signal => key ? tmdb.discover({ with_genres: key, sort_by: 'popularity.desc', page: 1 }, signal) : Promise.resolve(null), [key]);
  if (!key) return null;
  const seen = new Set(recent.map(movie => movie.id));
  return <MovieRow title="Movies You Might Like" subtitle="Inspired by the genres you have been exploring." movies={(data?.results || []).filter(movie => !seen.has(movie.id))} loading={loading} error={error}/>;
}

function SearchRecommendations() {
  const { history, recent } = useApp();
  const query = history[0];
  const { data, loading, error } = useResource(async signal => {
    if (!query) return null;
    const matches = await tmdb.search(query, 1, signal);
    const seed = matches.results?.[0];
    if (!seed) return null;
    const recommendations = await tmdb.recommendations(seed.id, signal);
    const excluded = new Set([seed.id, ...recent.map(movie => movie.id)]);
    return (recommendations.results || []).filter(movie => {
      if (excluded.has(movie.id)) return false;
      excluded.add(movie.id);
      return true;
    });
  }, [query, recent]);
  if (!query) return null;
  return <MovieRow title={'Because you searched for “' + query + '”'} subtitle="More movies related to your last search." movies={data || []} loading={loading} error={error}/>;
}

function DiscoverSomethingNew() {
  const [genre, setGenre] = useState(878);
  const { data, loading, error } = useResource(signal => tmdb.discover({ with_genres: genre, sort_by: 'popularity.desc' }, signal), [genre]);
  return <MovieRow title="Discover Something New" subtitle="Popular movies from a genre of your choice." movies={data?.results || []} loading={loading} error={error} to={'/explore?genre=' + genre}>
    <div className="chips discovery-chips">{genreShortcuts.map(item => <button key={item.id} className={'chip ' + (genre === item.id ? 'chip-active' : '')} aria-pressed={genre === item.id} onClick={() => setGenre(item.id)}>{item.name}</button>)}</div>
  </MovieRow>;
}

export default function Home() {
  const { setSetupOpen } = useApp();
  const featured = useResource(signal => isConfigured ? tmdb.list('trending', 1, signal) : Promise.resolve(null), []);
  const genres = useResource(signal => isConfigured ? tmdb.genres(signal) : Promise.resolve(null), []);
  const movie = featured.data?.results?.find(item => item.backdrop_path) || featured.data?.results?.[0];
  return <main className="page-shell home-page">
    <Hero movie={movie} genres={genres.data?.genres}/>
    {isConfigured && featured.error && <ErrorState error={featured.error}/>}
    {!isConfigured ? <>
      <section className="content-section genre-section"><div className="section-heading"><div><h2><span className="heading-line"/>Explore by genre</h2><p>Start with a genre that matches your mood.</p></div>
        <Link className="text-link" to="/genres">All genres <ArrowRight size={16}/></Link></div>
        <div className="genre-grid">{genreShortcuts.map(genre => <GenreCard key={genre.id} genre={genre}/>)}</div>
      </section>
      <section className="connect-banner"><span className="connect-icon"><Clapperboard size={23}/></span><div><h3>Bring your discovery feed to life</h3><p>Connect a free TMDB token to load trending movies, ratings, and recommendations.</p></div><button className="btn-secondary-custom" onClick={() => setSetupOpen(true)}>Setup guide <ArrowRight size={16}/></button></section>
    </> : <>
      <MovieRow title="Trending This Week" subtitle="The movies making waves right now." movies={featured.data?.results || []} loading={featured.loading} error={featured.error} to="/explore?collection=trending"/>
      <Preferences/>
      <SearchRecommendations/>
      <HomeRow kind="popular" title="Popular Movies" subtitle="Crowd favorites across the movie world."/>
      <HomeRow kind="top" title="Top Rated Movies" subtitle="Highly rated by the TMDB community."/>
      <HomeRow kind="now" title="Now Playing" subtitle="Currently in theaters."/>
      <HomeRow kind="upcoming" title="Upcoming Releases" subtitle="A look at what is coming next."/>
      <section className="content-section genre-section"><div className="section-heading"><div><h2><span className="heading-line"/>Explore by genre</h2><p>Discover a different side of cinema.</p></div><Link className="text-link" to="/genres">All genres <ArrowRight size={16}/></Link></div>
        <div className="genre-grid">{genreShortcuts.map(genre => <GenreCard key={genre.id} genre={genre}/>)}</div></section>
      <DiscoverSomethingNew/>
    </>}
  </main>;

}
