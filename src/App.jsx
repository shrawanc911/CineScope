import React, { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context';
import { Footer, GlobalOverlays, Navbar, EmptyState } from './components';
import Home from './home';
import { Explore, Genres, SearchPage } from './discovery';
import MovieDetails from './movie';
import Watchlist from './collection';

class ErrorBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <main className="page-shell inner-page"><EmptyState title="Something went wrong" action={<button className="btn-primary-custom" onClick={() => window.location.reload()}>Reload CineScope</button>}>Please reload the page to continue.</EmptyState></main>;
    return this.props.children;
  }
}
function NotFound() {
  return <main className="page-shell inner-page"><EmptyState title="Page not found" action={<Link className="btn-primary-custom" to="/">Back to home</Link>}>The page you requested could not be found.</EmptyState></main>;
}
function ScrollRestoration() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}
export default function App() {
  return <AppProvider><ScrollRestoration/><Navbar/><ErrorBoundary>
    <Routes><Route path="/" element={<Home/>}/><Route path="/explore" element={<Explore/>}/>
      <Route path="/search" element={<SearchPage/>}/><Route path="/genres" element={<Genres/>}/>
      <Route path="/movie/:id" element={<MovieDetails/>}/><Route path="/watchlist" element={<Watchlist/>}/>
      <Route path="*" element={<NotFound/>}/></Routes>
  </ErrorBoundary><Footer/><GlobalOverlays/></AppProvider>;
}
