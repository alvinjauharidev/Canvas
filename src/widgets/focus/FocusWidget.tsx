import React, { useState, useEffect } from 'react';

interface FocusWidgetProps {
  focusText: string;
  onUpdateFocusText?: (text: string) => void;
}

export const FocusWidget: React.FC<FocusWidgetProps> = ({ focusText, onUpdateFocusText }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(focusText || 'What is your main focus today?');

  // Follow external changes (settings reset, imported configuration).
  useEffect(() => {
    if (!isEditing) setText(focusText || 'What is your main focus today?');
  }, [focusText, isEditing]);

  const handleBlur = () => {
    setIsEditing(false);
    onUpdateFocusText?.(text);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full p-4 text-white select-none text-center">
      <div className="text-xs font-semibold tracking-wider uppercase text-white/60 mb-2">
        TODAY'S FOCUS
      </div>
      {isEditing ? (
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={(e) => e.key === 'Enter' && handleBlur()}
          autoFocus
          className="bg-transparent border-b border-white/40 text-center text-xl sm:text-2xl font-medium text-white focus:outline-none w-full max-w-lg"
        />
      ) : (
        <h3
          onClick={() => setIsEditing(true)}
          className="text-xl sm:text-2xl font-medium text-white/95 hover:text-white cursor-pointer transition-colors"
        >
          "{text}"
        </h3>
      )}
    </div>
  );
};
