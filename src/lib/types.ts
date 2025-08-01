import type { Database } from './types_db';

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Message = Database['public']['Tables']['messages']['Row'];
export type Channel = Database['public']['Tables']['channels']['Row'];

export type MessageWithProfile = Message & {
  profile: Profile | null;
};
