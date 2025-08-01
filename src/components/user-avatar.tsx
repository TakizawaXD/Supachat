import { type Profile } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface UserAvatarProps {
  profile: Profile | null;
  className?: string;
}

export default function UserAvatar({ profile, className }: UserAvatarProps) {
  const fallback = profile?.username ? profile.username.charAt(0).toUpperCase() : 'A';
  
  return (
    <Avatar className={className}>
      <AvatarImage src={profile?.avatar_url || ''} alt={profile?.username || 'User avatar'} />
      <AvatarFallback>{fallback}</AvatarFallback>
    </Avatar>
  );
}
