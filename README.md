# CineScope

A responsive, frontend-only movie discovery and recommendation website built with React, Vite, React Router, Bootstrap 5, Lucide, and the TMDB API.

## Run locally

Install Node.js 20 or later, then open a terminal in this directory.

```sh
npm install
cp .env.example .env.local
npm run dev
```

On PowerShell, use `Copy-Item .env.example .env.local` for the copy step. Open the local URL printed by Vite.

## Personal Experience

Major Indian ISPs -- expecially JIo and occasionally Airtel -- block themoviedb.org at the DNS/ SNI level, which causes the site to hang or time out.

1. Fastest Fix: Turn on Secure DNS in Your Browser
   i: Chrome / Edge / Brave: Go to Settings -> Privacy and Security -> Security, scroll down to Use Secure DNS, turn it on and select Cloudflare(1.1.1.1) or Google(Public DNS).
   ii: Android (for system-wide fix): Go to Settings -> Network & Internet -> Private DNS, select Private DNS provider hostname, and type one.one.one.one or dns.google.

## Configure TMDB

1. Create a TMDB account and visit [API settings](https://www.themoviedb.org/settings/api).
2. Request developer API access and copy the **API Read Access Token**.
3. Put it in `.env.local` as `VITE_TMDB_ACCESS_TOKEN=your_token_here`.
4. Restart the Vite development server.

Vite includes variables prefixed with `VITE_` in the browser build. This project is designed for a classroom frontend demonstration. Without a token, the site shows its illustrated welcome screen and setup guide. Live movie data requires a valid token and an internet connection.

## Features

- Featured weekly movie and trending, popular, top-rated, now-playing, and upcoming collections.
- Debounced movie suggestions, movie and person search, search history, and pagination.
- Genre, year, rating, language, and sorting controls in Discover.
- Movie details with cast, director, production companies, trailers, similar movies, and recommendations.
- Genre browsing and personalized suggestions based on recently viewed genres.
- Watchlist, favorites, recently viewed movies, search history, and theme saved in browser localStorage.
- Responsive navigation, loading skeletons, error and empty states, toasts, and a custom 404 page.

TMDB movie search does not accept genre, year, rating, or sort parameters. Search filters and sorting therefore apply to the current result page. Explore uses TMDB Discover for server-side filtering and sorting across pages. Recommendations use TMDB endpoints and local genre frequencies.

## Project structure

```text
public/                  Brand mark and illustrated welcome artwork
src/
  services/tmdbApi.js    Central TMDB requests and image helpers
  App.jsx                Routes, layout, and error boundary
  main.jsx               React entry point
  components.jsx         Navigation, cards, rows, dialogs, and footer
  context.jsx            Persistent collections, theme, and notifications
  hooks.js               Debouncing, resource loading, and storage helpers
  home.jsx               Featured hero and discovery collections
  discovery.jsx          Search, filters, pagination, and genres
  genres.jsx             Illustrated genre cards
  movie.jsx              Movie details and trailers
  collection.jsx         Watchlist, favorites, and recent views
  styles.css             Theme and responsive styles
.env.example             Token configuration template
```

## Production build

```sh
npm run build
npm run preview
```

The generated `dist/` directory can be served by a free static host. Configure the host to serve `index.html` for unknown paths so that React Router can handle direct links and refreshes. Set the token in the build environment before building.

## Notes

- There is no backend, database, account system, or streaming service.
- TMDB requests, image loading, and YouTube trailers require internet access. Trailer availability depends on TMDB and YouTube.
- Browser collections are specific to the current browser and can be cleared with browser storage.
- TMDB may rate-limit requests. The interface reports request failures and provides a retry action.

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB.

Visit [TMDB](https://www.themoviedb.org) and its [API documentation](https://developer.themoviedb.org/docs/getting-started).

The unmodified TMDB logo is by Travis Bell, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tmdb.new.logo.svg), under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
