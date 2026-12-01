import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search as SearchIcon, SlidersHorizontal, X } from 'lucide-react';
import { MediaCard } from '../components/MediaCard';
import { useApp } from '../context/AppContext';
import { ottService } from '../services/ottService';

const GENRES = [
  'All',
  'Action',
  'Sci-Fi',
  'Thriller',
  'Epic Fantasy',
  'Crime',
  'Romance',
  'Mystery',
  'Animation',
  'Live Sports',
];

const LANGUAGES = ['All', 'Hindi', 'English', 'Tamil', 'Telugu', 'Japanese', 'Marathi'];
const TYPES = [
  { id: 'All', label: 'All Formats' },
  { id: 'originals', label: 'CINOVA Originals' },
  { id: 'series', label: 'Series' },
  { id: 'movie', label: 'Movies' },
  { id: 'sports', label: 'Live Sports' },
  { id: 'kids', label: 'Kids' },
];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialHub = searchParams.get('hub') || '';

  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState(
    GENRES.includes(initialHub) ? initialHub : 'All'
  );
  const [language, setLanguage] = useState(
    LANGUAGES.includes(initialHub) ? initialHub : 'All'
  );
  const [type, setType] = useState(
    initialHub === 'isOriginal'
      ? 'originals'
      : ['sports', 'kids', 'movie', 'series'].includes(initialHub)
      ? initialHub
      : 'All'
  );

  const { isKidsMode } = useApp();

  const results = useMemo(() => {
    let list = ottService.searchCatalog({
      query,
      genre,
      language,
      type,
      kidsMode: isKidsMode,
    });
    if (initialHub === '4k') {
      list = list.filter((i) => i.videoQuality?.includes('4K'));
    }
    return list;
  }, [query, genre, language, type, isKidsMode, initialHub]);

  const clearAll = () => {
    setQuery('');
    setGenre('All');
    setLanguage('All');
    setType('All');
    setSearchParams({});
  };

  const hasFilters =
    query || genre !== 'All' || language !== 'All' || type !== 'All' || initialHub;

  return (
    <div className="min-h-screen px-4 md:px-10 pt-20 md:pt-8 pb-24 md:pb-16 space-y-8">
      {/* Header & Big Cinematic Search Input */}
      <div className="max-w-4xl space-y-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-white tracking-tight">
            Search & Explore
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Find movies, CINOVA Originals, live sports, actors, genres, or audio languages
          </p>
        </div>

        <div className="relative group">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#FF4D6D] transition-colors" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try 'Obsidian Crown', 'Cricket', 'Sci-Fi', 'Hindi', 'Astro Pups'..."
            className="w-full rounded-2xl bg-[#121522] border border-white/12 focus:border-[#E11D74] focus:ring-2 focus:ring-[#E11D74]/25 pl-12 pr-12 py-4 text-base text-white placeholder:text-slate-500 outline-none transition-all"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Rails */}
      <div className="space-y-4">
        {/* Format Pills */}
        <div className="flex items-center flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Format:
          </span>
          {TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setType(t.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                type === t.id
                  ? 'cinova-gradient-bg text-white shadow-lg'
                  : 'bg-white/[0.06] text-slate-300 hover:bg-white/12 border border-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Genre + Language Rows */}
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 shrink-0">
              <Filter className="h-3.5 w-3.5" />
              Genre:
            </span>
            {GENRES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenre(g)}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  genre === g
                    ? 'bg-white text-black font-bold'
                    : 'bg-[#121522] text-slate-300 hover:bg-white/10 border border-white/10'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="lang-select" className="text-xs font-semibold text-slate-400">
              Audio:
            </label>
            <select
              id="lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-xl bg-[#121522] border border-white/12 px-3 py-1.5 text-xs font-semibold text-white outline-none focus:border-[#2596FF]"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang} className="bg-[#0C0E16]">
                  {lang === 'All' ? 'All Languages' : lang}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/25 transition-colors cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Header & Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">
            {query ? `Results for "${query}"` : 'Discover on CINOVA'}{' '}
            <span className="text-slate-400 font-normal text-sm">
              ({results.length} {results.length === 1 ? 'title' : 'titles'})
            </span>
          </h2>
        </div>

        {results.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-5">
            {results.map((item) => (
              <MediaCard key={item.id} item={item} variant="poster" fluid />
            ))}
          </div>
        ) : (
          <div className="glass-panel rounded-2xl p-12 text-center space-y-3">
            <p className="font-display text-xl font-bold text-white">
              No titles match your current filters
            </p>
            <p className="text-sm text-slate-400">
              Try clearing a genre or language filter, or search for a different title.
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-2 cinova-gradient-bg rounded-xl px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              Show Full Catalog
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
