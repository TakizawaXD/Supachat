'use server';

import { createServerClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function sendMessage(formData: FormData) {
  const supabase = createServerClient();
  const content = formData.get('content') as string;
  const imageFile = formData.get('image') as File | null;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'You must be logged in to send messages.' };
  }

  // Handle image upload
  if (imageFile && imageFile.size > 0) {
    const fileExt = imageFile.name.split('.').pop();
    const fileName = `${user.id}-${Date.now()}.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from('message_attachments')
      .upload(fileName, imageFile);

    if (uploadError) {
      console.error('Image upload error:', uploadError);
      return { error: 'Failed to upload image.' };
    }

    const { data: { publicUrl } } = supabase.storage
      .from('message_attachments')
      .getPublicUrl(fileName);

    const { error: insertImageError } = await supabase.from('messages').insert({
      content: publicUrl,
      user_id: user.id,
      channel_id: 1, // Hardcoded channel_id
      is_image: true,
    });
    
    if (insertImageError) {
        console.error('Image message insert error:', insertImageError);
        return { error: 'Failed to save image message.' };
    }

  } else if (content && content.trim() !== '') {
    // Handle text message
    const { error } = await supabase.from('messages').insert({
      content: content.trim(),
      user_id: user.id,
      channel_id: 1, // Hardcoded channel_id
    });

    if (error) {
        console.error('Text message insert error:', error);
        return { error: 'Failed to send message.' };
    }
  } else {
    return { error: 'Message cannot be empty.' };
  }


  revalidatePath('/'); // Revalidate the chat page to show new messages
  return { success: true };
}
