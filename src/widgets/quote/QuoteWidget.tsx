import React from 'react';

interface QuoteWidgetProps {
  quote?: { text: string; author: string };
}

export const QuoteWidget: React.FC<QuoteWidgetProps> = ({ quote }) => {
  const text = quote?.text || 'Simplicity is the ultimate sophistication.';
  const author = quote?.author || 'Leonardo da Vinci';

  return (
    <div className="flex flex-col items-center justify-center h-full w-full p-4 text-white select-none text-center">
      <blockquote className="text-sm sm:text-base italic font-serif text-white/90 leading-relaxed max-w-md">
        "{text}"
      </blockquote>
      <div className="mt-2 text-xs font-sans text-white/60 tracking-wider uppercase font-medium">
        — {author}
      </div>
    </div>
  );
};
