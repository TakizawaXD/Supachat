import Link from 'next/link';
import AuthForm from '@/components/auth-form';
import { Icons } from '@/components/icons';

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
         <div className="mb-8 flex flex-col items-center text-center">
          <Icons.logo className="h-12 w-12 mb-4 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">Create your Supachat account</h1>
          <p className="text-muted-foreground">Join the conversation in seconds</p>
        </div>
        
        <AuthForm type="signup" />

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
