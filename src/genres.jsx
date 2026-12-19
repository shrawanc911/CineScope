import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const genreShortcuts = [
  { id: 28, name: 'Action', art: 'action' },
  { id: 878, name: 'Science Fiction', art: 'scifi' },
  { id: 18, name: 'Drama', art: 'drama' },
  { id: 53, name: 'Thriller', art: 'thriller' },
  { id: 16, name: 'Animation', art: 'animation' },
  { id: 9648, name: 'Mystery', art: 'mystery' }
];

const colors = {
  action: ['#e87548', '#592b47', '#211d37'],
  scifi: ['#b09aff', '#493f95', '#171d42'],
  drama: ['#e67995', '#722d54', '#301e3e'],
  thriller: ['#5bc5ae', '#24596b', '#132c3e'],
  animation: ['#f5b766', '#a85d83', '#4e3972'],
  mystery: ['#a38bea', '#57448c', '#24203f']
};

function Art({ type, id }) {
  const palette = colors[type] || colors.mystery;
  const gradient = 'genre-grad-' + id;
  const glow = 'genre-glow-' + id;
  return <svg viewBox="0 0 260 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="genre-art">
    <defs><linearGradient id={gradient} x2="1" y2="1"><stop stopColor={palette[0]}/><stop offset=".5" stopColor={palette[1]}/><stop offset="1" stopColor={palette[2]}/></linearGradient>
      <radialGradient id={glow}><stop stopColor={palette[0]} stopOpacity=".75"/><stop offset="1" stopColor={palette[0]} stopOpacity="0"/></radialGradient></defs>
    <path d="M0 0h260v150H0z" fill={'url(#' + gradient + ')'}/>
    <circle cx="172" cy="48" r="86" fill={'url(#' + glow + ')'}/>
    {type === 'scifi' && <g>
      <g fill="#ded4ff" opacity=".8">{Array.from({ length: 22 }, (_, i) => <circle key={i} cx={(i * 37 + 12) % 260} cy={(i * 23 + 7) % 105} r={i % 4 === 0 ? 1.2 : .6}/>)}</g>
      <circle cx="166" cy="55" r="35" fill="#ada0ef"/><path d="M140 31q45 9 58 36a35 35 0 0 1-58-36" fill="#6159a8"/>
      <ellipse cx="166" cy="55" rx="60" ry="10" transform="rotate(-18 166 55)" fill="none" stroke="#d1bbff" strokeWidth="4"/>
    </g>}
    {type === 'action' && <g>
      <path d="m100 115 10-39 11 5 8-28 12 11 13-23 9 26 15-9 11 57z" fill="#482b45"/>
      <path d="m13 83 105-32-44 22zm101-46 104-31-65 31zm42 52 104-36-49 27z" fill="#ffc18a" opacity=".85"/>
      <path d="m137 10-17 37 22-10-11 31 40-49-24 8 15-27z" fill="#ffba77"/>
    </g>}
    {type === 'drama' && <g>
      <path d="M0 0h62Q40 31 51 63T26 125H0zm260 0h-62q22 31 11 63t25 62h26z" fill="#682644"/>
      <path d="M17 0q16 48 0 101M37 0q-1 37-10 56M244 0q-16 48 0 101M224 0q1 37 10 56" fill="none" stroke="#d97b95" strokeWidth="3" opacity=".65"/>
      <path d="m108 0-44 112h119L150 0z" fill="#ffc2c8" opacity=".17"/><path d="M90 109q40-19 80 0v9H90z" fill="#50223c"/>
    </g>}
    {type === 'thriller' && <g>
      <circle cx="158" cy="42" r="20" fill="#8cd5bd" opacity=".7"/>
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={'M' + (i * 23 - 12) + ' 110 l12 -68 12 68z'} fill={i % 2 ? '#193c49' : '#245360'}/>)}
      <path d="M0 106q56-14 130 0t130-8v52H0z" fill="#183643"/>
    </g>}
    {type === 'animation' && <g>
      <circle cx="152" cy="48" r="28" fill="#f9cb78"/><path d="M83 103q13-37 45-23 15-39 45-15 24-12 51 24v22z" fill="#cc88a6"/>
      <path d="M52 112q38-25 78-10 34-34 81-9 21-10 49-4v61H52z" fill="#7a5a9d"/>
      <path d="m204 22 3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ffe0a0"/>
    </g>}
    {type === 'mystery' && <g>
      <path d="M65 55q64-59 130 0-65 61-130 0z" fill="#4c397e" stroke="#b8a2f4" strokeWidth="2"/>
      <circle cx="130" cy="55" r="20" fill="#a18ae7"/><circle cx="130" cy="55" r="9" fill="#352958"/><circle cx="124" cy="49" r="3" fill="#ece3ff"/>
      <path d="M73 31q52-28 111-1M75 81q53 30 110-1" fill="none" stroke="#bcabf0" opacity=".6"/>
    </g>}
  </svg>;
}

export function GenreCard({ genre }) {
  const type = genre.art || genreShortcuts.find(item => item.id === genre.id)?.art || 'mystery';
  return <Link className="genre-card" to={'/explore?genre=' + genre.id}>
    <Art type={type} id={genre.id}/><span className="genre-label">{genre.name}<ArrowUpRight size={16}/></span>
  </Link>;
}
