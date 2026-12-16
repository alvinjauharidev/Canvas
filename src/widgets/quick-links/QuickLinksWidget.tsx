import React, { useState } from 'react';
import { QuickLinkItem } from '../../types';
import { Plus, X, Globe, ExternalLink } from 'lucide-react';

interface QuickLinksWidgetProps {
  items: QuickLinkItem[];
  onUpdateItems?: (items: QuickLinkItem[]) => void;
  isCustomizing?: boolean;
}

export const QuickLinksWidget: React.FC<QuickLinksWidgetProps> = ({
  items,
  onUpdateItems,
  isCustomizing,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const getFaviconUrl = (url: string) => {
    try {
      const domain = new URL(url.startsWith('http') ? url : `https://${url}`).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
    } catch {
      return '';
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newUrl) return;

    const formattedUrl = newUrl.startsWith('http') ? newUrl : `https://${newUrl}`;
    const newItem: QuickLinkItem = {
      id: String(Date.now()),
      name: newName,
      url: formattedUrl,
    };

    onUpdateItems?.([...items, newItem]);
    setNewName('');
    setNewUrl('');
    setIsAdding(false);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onUpdateItems?.(items.filter((item) => item.id !== id));
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full select-none">
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 p-2">
        {items.map((link) => {
          const favicon = getFaviconUrl(link.url);
          return (
            <a
              key={link.id}
              href={link.url}
              target="_self"
              className="group relative flex flex-col items-center gap-2 transition-all transform hover:-translate-y-1"
            >
              <div className="relative w-14 h-14 rounded-2xl bg-white/6 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-colors group-hover:border-white/25">
                {favicon ? (
                  <img
                    src={favicon}
                    alt={link.name}
                    loading="lazy"
                    decoding="async"
                    className="w-7 h-7 object-contain rounded"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <Globe className="w-6 h-6 text-white/80" />
                )}
                {isCustomizing && (
                  <button
                    onClick={(e) => handleDelete(link.id, e)}
                    className="absolute -top-2 -right-2 p-1 bg-red-500/80 hover:bg-red-600 text-white rounded-full shadow transition-all"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <span className="text-xs font-medium text-white/80 group-hover:text-white transition-colors truncate max-w-[80px] text-center">
                {link.name}
              </span>
            </a>
          );
        })}

        {isCustomizing && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex flex-col items-center gap-2 group"
          >
            <div className="w-14 h-14 rounded-2xl bg-white/4 hover:bg-white/8 border border-dashed border-white/15 flex items-center justify-center transition-colors text-white/60 hover:text-white">
              <Plus className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-white/50 group-hover:text-white/80">Add</span>
          </button>
        )}
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAdd}
            className="bg-zinc-900/90 border border-white/15 rounded-2xl p-6 w-full max-w-md shadow-2xl text-white space-y-4"
          >
            <h3 className="text-lg font-medium text-white">Add Quick Link</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-white/60 block mb-1">Link Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GitHub"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-white/60 block mb-1">URL</label>
                <input
                  type="text"
                  required
                  placeholder="https://github.com"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 text-sm text-white/70 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-500 font-medium text-white rounded-xl shadow transition"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
