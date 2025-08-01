import { createServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { type User } from '@supabase/supabase-js';
import { type Profile, type MessageWithProfile } from '@/lib/types';
import ChatClient from '@/components/chat/chat-client';

export const dynamic = 'force-dynamic'

export default async function Home() {
  const supabase = createServerClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) {
    // This case might happen if the handle_new_user trigger fails.
    // We'll sign out the user and redirect to login.
    await supabase.auth.signOut();
    return redirect('/login');
  }

  const { data: messages } = await supabase
    .from('messages')
    .select('*, profile:profiles(*)')
    .eq('channel_id', 1) // Hardcoded to channel 1 for simplicity
    .order('created_at', { ascending: true });

  return (
    <ChatClient 
      user={user as User} 
      profile={profile as Profile} 
      initialMessages={messages as MessageWithProfile[] ?? []} 
    />
  );
}
