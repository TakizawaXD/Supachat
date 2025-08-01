'use client';

import { login, signup } from '@/actions/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFormState } from 'react-dom';
import SubmitButton from './submit-button';

interface AuthFormProps {
  type: 'login' | 'signup';
}

const initialState = {
  error: null,
};

export default function AuthForm({ type }: AuthFormProps) {
  const [state, formAction] = useFormState(type === 'login' ? login : signup, initialState);
  const { toast } = useToast();

  if (state?.error) {
    toast({
      title: 'Authentication Error',
      description: state.error,
      variant: 'destructive',
    });
  }

  return (
    <form action={formAction} className="space-y-4">
      {type === 'signup' && (
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input id="username" name="username" placeholder="Your cool username" required />
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" placeholder="m@example.com" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required minLength={6} placeholder="••••••••" />
      </div>
      <SubmitButton className="w-full">
        {type === 'login' ? 'Log In' : 'Sign Up'}
      </SubmitButton>
    </form>
  );
}
