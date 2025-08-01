'use client';

import { useState, useRef, useTransition, ChangeEvent } from 'react';
import { sendMessage } from '@/actions/chat';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Paperclip, Send, Bot, SmilePlus, X, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import EmojiSuggestions from './emoji-suggestions';
import { suggestEmojis, type EmojiSuggestionOutput } from '@/ai/flows/emoji-suggestion';

interface MessageInputProps {
  onTyping: (isTyping: boolean) => void;
}

export default function MessageInput({ onTyping }: MessageInputProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [content, setContent] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const [isAiLoading, setIsAiLoading] = useState(false);
  const [emojiSuggestions, setEmojiSuggestions] = useState<string[]>([]);

  const handleFormSubmit = async (formData: FormData) => {
    if (imageFile) {
        formData.append('image', imageFile);
    }
    
    const result = await sendMessage(formData);
    if (result?.error) {
      toast({
        title: 'Error sending message',
        description: result.error,
        variant: 'destructive',
      });
    } else {
      formRef.current?.reset();
      setContent('');
      handleRemoveImage();
      setEmojiSuggestions([]);
      onTyping(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setContent(e.target.value);
    if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
    }
    onTyping(true);
    typingTimeoutRef.current = setTimeout(() => {
        onTyping(false);
    }, 2000);
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  }

  const handleEmojiSuggestion = async () => {
    if(!content.trim()) return;
    setIsAiLoading(true);
    setEmojiSuggestions([]);
    try {
        const result: EmojiSuggestionOutput = await suggestEmojis({ message: content });
        setEmojiSuggestions(result.emojis);
    } catch (error) {
        toast({ title: "Error getting suggestions", variant: "destructive" });
    }
    setIsAiLoading(false);
  };

  const handleEmojiClick = (emoji: string) => {
    setContent(prev => prev + emoji);
  };


  return (
    <div className="p-4 border-t bg-background">
        {imagePreview && (
            <div className="relative w-24 h-24 mb-2 rounded-md overflow-hidden">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover"/>
                <Button variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6" onClick={handleRemoveImage}>
                    <X className="h-4 w-4"/>
                </Button>
            </div>
        )}
      <form ref={formRef} action={handleFormSubmit} className="relative">
        <Input
          name="content"
          placeholder="Send a message to #general"
          className="pr-24"
          autoComplete="off"
          value={content}
          onChange={handleInputChange}
          disabled={!!imagePreview}
        />
        <div className="absolute top-1/2 right-2 -translate-y-1/2 flex items-center gap-1">
          <Button type="button" variant="ghost" size="icon" onClick={() => fileInputRef.current?.click()} disabled={!!content}>
            <Paperclip className="h-5 w-5" />
          </Button>
          <input type="file" name="image" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden"/>
          <Button type="submit" variant="ghost" size="icon">
            <Send className="h-5 w-5 text-primary" />
          </Button>
        </div>
      </form>
       <div className="mt-2 flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleEmojiSuggestion} disabled={isAiLoading || !content.trim()}>
                {isAiLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
                Suggest Emojis
            </Button>
            {emojiSuggestions.length > 0 && (
                <EmojiSuggestions suggestions={emojiSuggestions} onEmojiClick={handleEmojiClick} />
            )}
        </div>
    </div>
  );
}
