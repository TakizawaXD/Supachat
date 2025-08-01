'use client';

import { Hash } from 'lucide-react';

interface ChatHeaderProps {
  channelName: string;
}

export default function ChatHeader({ channelName }: ChatHeaderProps) {
  return (
    <header className="flex h-14 items-center border-b bg-background/80 backdrop-blur-sm px-4 shadow-sm">
      <div className="flex items-center gap-2">
        <Hash className="h-6 w-6 text-muted-foreground" />
        <h2 className="text-lg font-semibold">{channelName}</h2>
      </div>
    </header>
  );
}
