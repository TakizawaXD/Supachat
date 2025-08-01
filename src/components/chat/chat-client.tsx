'use client';

import React, { useState, useEffect, useRef } from 'react';
import { type User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import { type Profile, type MessageWithProfile } from '@/lib/types';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarTrigger, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { logout } from '@/actions/auth';
import { Button } from '@/components/ui/button';
import { LogOut, Bot, Tv, Mic, Settings } from 'lucide-react';
import ChatHeader from './chat-header';
import MessageList from './message-list';
import MessageInput from './message-input';
import { Badge } from '../ui/badge';
import { Icons } from '../icons';

interface ChatClientProps {
  user: User;
  profile: Profile;
  initialMessages: MessageWithProfile[];
}

interface PresenceState {
  online_at: string;
  presence_ref: string;
  username: string;
  avatar_url: string | null;
  is_typing: boolean;
}

export default function ChatClient({ user, profile, initialMessages }: ChatClientProps) {
  const supabase = createClient();
  const [messages, setMessages] = useState(initialMessages);
  const [onlineUsers, setOnlineUsers] = useState<Map<string, PresenceState>>(new Map());
  const [typingUsers, setTypingUsers] = useState<PresenceState[]>([]);
  const channelRef = useRef<any>(null);

  useEffect(() => {
    const handleNewMessage = (payload: any) => {
      const newMessage = {
        ...payload.new,
        profile: onlineUsers.has(payload.new.user_id)
          ? { id: payload.new.user_id, username: onlineUsers.get(payload.new.user_id)?.username || '...', avatar_url: onlineUsers.get(payload.new.user_id)?.avatar_url || null }
          : { id: payload.new.user_id, username: '...', avatar_url: null },
      };
      setMessages((prevMessages) => [...prevMessages, newMessage as MessageWithProfile]);
    };

    const messageSubscription = supabase
      .channel('public:messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, handleNewMessage)
      .subscribe();

    const presenceChannel = supabase.channel('presence-channel', {
      config: {
        presence: {
          key: user.id,
        },
      },
    });

    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState<PresenceState>();
        const presences = new Map<string, PresenceState>();
        for (const id in state) {
          const presence = state[id][0];
          presences.set(id, presence);
        }
        setOnlineUsers(presences);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        setOnlineUsers(prev => new Map(prev).set(key, newPresences[0]));
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        setOnlineUsers(prev => {
          const newMap = new Map(prev);
          newMap.delete(key);
          return newMap;
        });
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.track({
            online_at: new Date().toISOString(),
            username: profile.username,
            avatar_url: profile.avatar_url,
            is_typing: false,
          });
        }
      });
    
    channelRef.current = presenceChannel;

    return () => {
      supabase.removeChannel(messageSubscription);
      supabase.removeChannel(presenceChannel);
      channelRef.current = null;
    };
  }, [supabase, user.id, profile.username, profile.avatar_url, onlineUsers]);

  useEffect(() => {
    const currentlyTyping = Array.from(onlineUsers.values()).filter(u => u.is_typing);
    setTypingUsers(currentlyTyping);
  }, [onlineUsers]);

  const handleTyping = (isTyping: boolean) => {
    if (channelRef.current) {
        channelRef.current.track({
            is_typing: isTyping,
            online_at: new Date().toISOString(),
            username: profile.username,
            avatar_url: profile.avatar_url,
        });
    }
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-sidebar">
        <Sidebar collapsible="icon">
          <SidebarHeader>
             <div className="flex items-center gap-2 px-2 group-data-[collapsible=icon]:justify-center">
                <Icons.logo className="size-6 shrink-0"/>
                <span className="text-lg font-semibold group-data-[collapsible=icon]:hidden">Supachat</span>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive># general</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <div className="flex items-center justify-between p-2 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-2">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={profile.avatar_url || ''} alt={profile.username || 'user'} />
                  <AvatarFallback>{profile.username?.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium group-data-[collapsible=icon]:hidden">{profile.username}</span>
              </div>
              <form action={logout}>
                <Button variant="ghost" size="icon" className="group-data-[collapsible=icon]:h-8 group-data-[collapsible=icon]:w-8" type="submit">
                  <LogOut className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="flex flex-col">
          <ChatHeader channelName="general" />
          <div className="flex-1 flex overflow-hidden">
            <main className="flex-1 flex flex-col">
              <MessageList messages={messages} typingUsers={typingUsers} />
              <MessageInput onTyping={handleTyping} />
            </main>
            <aside className="w-64 border-l bg-background/50 p-4 hidden md:block">
              <h3 className="font-semibold mb-4">Online - {onlineUsers.size}</h3>
              <ul className="space-y-3">
                {Array.from(onlineUsers.values()).map(p => (
                   <li key={p.presence_ref} className="flex items-center gap-3">
                    <div className="relative">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={p.avatar_url || ''} alt={p.username} />
                            <AvatarFallback>{p.username?.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <Badge className="absolute bottom-0 right-0 p-0 h-3 w-3 border-2 border-background" style={{backgroundColor: '#22c55e'}}/>
                    </div>
                    <span>{p.username}</span>
                   </li>
                ))}
              </ul>
            </aside>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
