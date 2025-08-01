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

  // If the user has a session but no profile, it's likely a new user.
  // The handle_new_user trigger should create a profile.
  // If it's still null, we'll wait a moment and refetch.
  if (!profile) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const { data: refetchedProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (!refetchedProfile) {
      // If profile is still not there, something is wrong.
      // Signing out to avoid an inconsistent state.
      await supabase.auth.signOut();
      return redirect('/login');
    }
    
    return <ChatClient 
      user={user as User} 
      profile={refetchedProfile as Profile} 
      initialMessages={[]} 
    />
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
