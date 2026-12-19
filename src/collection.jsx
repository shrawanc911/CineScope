import React, { useState } from 'react';
import { Bookmark, Clock, Heart, Trash2 } from 'lucide-react';
import { EmptyState, MovieGrid } from './components';
import { useApp } from './context';

export default function Watchlist() {
  const [tab, setTab] = useState('saved');
  const { saved, favorites, recent, clearRecent } = useApp();
  const lists = { saved, favorites, recent };
  const tabs = [['saved', 'My watchlist', Bookmark], ['favorites', 'Favorites', Heart], ['recent', 'Recently viewed', Clock]];
  return <main className="page-shell inner-page"><div className="page-intro"><div className="kicker">YOUR COLLECTION</div><h1>My watchlist</h1><p>Your saved movies, favorites, and viewing history in one place.</p></div>
    <div className="tabs">{tabs.map(([key, label, Icon]) => <button key={key} className={'tab ' + (tab === key ? 'active' : '')} onClick={() => setTab(key)}><Icon size={16}/> {label} <span className="tab-count">{lists[key].length}</span></button>)}</div>
    <div className="results-heading"><h2>{tabs.find(item => item[0] === tab)[1]}</h2>
      {tab === 'recent' && recent.length > 0 && <button className="plain-button" onClick={clearRecent}><Trash2 size={16}/> Clear history</button>}</div>
    {lists[tab].length ? <MovieGrid movies={lists[tab]}/> : <EmptyState title={tab === 'recent' ? 'No recently viewed movies' : tab === 'favorites' ? 'No favorites yet' : 'Your watchlist is empty'}>
      {tab === 'recent' ? 'Open a movie to see it here.' : 'Explore movies and use the card buttons to save them here.'}</EmptyState>}
  </main>;
}
