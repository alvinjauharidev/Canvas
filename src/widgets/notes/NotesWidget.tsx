import React from 'react';

interface NotesWidgetProps {
  notes: string;
  onUpdateNotes?: (notes: string) => void;
}

export const NotesWidget: React.FC<NotesWidgetProps> = ({ notes, onUpdateNotes }) => {
  return (
    <div className="flex flex-col h-full w-full p-4 text-white overflow-hidden">
      <div className="flex items-center justify-between mb-2 border-b border-white/10 pb-2">
        <h3 className="text-xs font-semibold tracking-wider uppercase text-white/70">
          Quick Note
        </h3>
      </div>
      <textarea
        value={notes}
        onChange={(e) => onUpdateNotes?.(e.target.value)}
        placeholder="Type quick notes here..."
        className="flex-1 w-full bg-transparent resize-none outline-none text-sm text-white/90 placeholder-white/40 leading-relaxed custom-scrollbar"
      />
    </div>
  );
};
