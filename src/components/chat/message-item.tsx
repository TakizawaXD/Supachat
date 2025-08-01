import { type MessageWithProfile } from '@/lib/types';
import UserAvatar from '../user-avatar';
import { format } from 'date-fns';
import Image from 'next/image';

interface MessageItemProps {
  message: MessageWithProfile;
  showAvatarAndName: boolean;
}

export default function MessageItem({ message, showAvatarAndName }: MessageItemProps) {
  return (
    <div className="flex gap-4 group hover:bg-muted/20 px-4 py-1 rounded-md transition-colors">
      {showAvatarAndName ? (
         <UserAvatar profile={message.profile} />
      ) : (
        <div className="w-10" >
            <span className="hidden group-hover:inline-block text-xs text-muted-foreground self-start mt-1">
                {format(new Date(message.created_at), 'HH:mm')}
            </span>
        </div>
      )}
      <div className="flex-1">
        {showAvatarAndName && (
          <div className="flex items-baseline gap-2">
            <p className="font-semibold text-foreground">{message.profile?.username || 'Anonymous'}</p>
            <p className="text-xs text-muted-foreground">
              {format(new Date(message.created_at), 'MM/dd/yyyy HH:mm')}
            </p>
          </div>
        )}
        {message.is_image ? (
            <div className="mt-2 max-w-xs rounded-lg overflow-hidden">
                <Image
                    src={message.content || 'https://placehold.co/400x300.png'}
                    alt="Image attachment"
                    width={400}
                    height={300}
                    className="object-cover"
                    data-ai-hint="message attachment"
                />
            </div>
        ) : (
            <p className="text-foreground/90 whitespace-pre-wrap">{message.content}</p>
        )}
      </div>
    </div>
  );
}
