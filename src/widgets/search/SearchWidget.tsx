import React, { useState, useRef, useEffect } from 'react';
import { SearchConfig, SearchProvider } from '../../types';
import { Search } from 'lucide-react';

interface SearchWidgetProps {
  config: SearchConfig;
}

const PROVIDER_URLS: Record<SearchProvider, string> = {
  google: 'https://www.google.com/search?q=',
  bing: 'https://www.bing.com/search?q=',
  duckduckgo: 'https://duckduckgo.com/?q=',
  brave: 'https://search.brave.com/search?q=',
  custom: '',
};

export const SearchWidget: React.FC<SearchWidgetProps> = ({ config }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    let searchUrl = '';
    if (config.provider === 'custom' && config.customUrl) {
      searchUrl = config.customUrl.replace('%s', encodeURIComponent(query.trim()));
    } else {
      const baseUrl = PROVIDER_URLS[config.provider] || PROVIDER_URLS.google;
      searchUrl = baseUrl + encodeURIComponent(query.trim());
    }

    if (config.openInNewTab) {
      window.open(searchUrl, '_blank');
    } else {
      window.location.href = searchUrl;
    }
  };

  return (
    <div className="flex items-center justify-center h-full w-full">
      <form onSubmit={handleSearch} className="relative w-full max-w-xl group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/50 group-focus-within:text-white/90 transition-colors">
          <Search className="w-5 h-5" />
        </div>
        <input
          id="canvas-search-input"
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search the web... (Press / to focus)"
          className="w-full pl-12 pr-4 py-3.5 bg-white/10 hover:bg-white/[0.14] focus:bg-white/[0.16] border border-white/15 hover:border-white/25 focus:border-white/35 text-white placeholder-white/50 rounded-2xl outline-none transition-colors text-base font-medium tracking-wide"
        />
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-xs text-white/60 bg-white/10 border border-white/15 rounded-md">
            /
          </kbd>
        </div>
      </form>
    </div>
  );
};
