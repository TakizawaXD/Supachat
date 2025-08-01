'use client';

interface EmojiSuggestionsProps {
  suggestions: string[];
  onEmojiClick: (emoji: string) => void;
}

export default function EmojiSuggestions({ suggestions, onEmojiClick }: EmojiSuggestionsProps) {
  return (
    <div className="flex gap-2 items-center bg-muted p-1 rounded-full">
      {suggestions.map((emoji, index) => (
        <button
          key={index}
          onClick={() => onEmojiClick(emoji)}
          className="text-xl hover:scale-125 transition-transform duration-200 p-1 rounded-full hover:bg-background"
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
