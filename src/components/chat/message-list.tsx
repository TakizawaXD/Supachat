'use client';

import React, { useEffect, useRef } from 'react';
import { type MessageWithProfile } from '@/lib/types';
import MessageItem from './message-item';
import { ScrollArea } from '../ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

interface MessageListProps {
  messages: MessageWithProfile[];
  typingUsers: { username: string; avatar_url: string | null }[];
}

export default function MessageList({ messages, typingUsers }: MessageListProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  }, [messages, typingUsers]);

  return (
    <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div ref={viewportRef} className="h-full">
            <div className="space-y-6">
                {messages.map((message, index) => {
                const showAvatarAndName = index === 0 || messages[index - 1].user_id !== message.user_id;
                return (
                    <MessageItem key={message.id} message={message} showAvatarAndName={showAvatarAndName} />
                );
                })}
            </div>
            {typingUsers.length > 0 && (
                <div className="flex items-center gap-2 p-2 text-sm text-muted-foreground">
                    {typingUsers.map(user => (
                        <Avatar key={user.username} className="h-6 w-6">
                            <AvatarImage src={user.avatar_url || ''} alt={user.username} />
                            <AvatarFallback>{user.username?.charAt(0)}</AvatarFallback>
                        </Avatar>
                    ))}
                    <span>
                        {typingUsers.map(u => u.username).join(', ')} 
                        {typingUsers.length === 1 ? ' is' : ' are'} typing...
                    </span>
                    <div className="flex gap-0.5 items-end ml-1 h-4">
                        <span className="w-1 h-1 bg-muted-foreground rounded-full animate-[bounce_1s_infinite_200ms]"></span>
                        <span className="w-1 h-1 bg-muted-foreground rounded-full animate-[bounce_1s_infinite_400ms]"></span>
                        <span className="w-1 h-1 bg-muted-foreground rounded-full animate-[bounce_1s_infinite_600ms]"></span>
                    </div>
                </div>
            )}
        </div>
    </ScrollArea>
  );
}
