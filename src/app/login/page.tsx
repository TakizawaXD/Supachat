import Link from 'next/link';
import AuthForm from '@/components/auth-form';
import { Icons } from '@/components/icons';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Icons.logo className="h-12 w-12 mb-4 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">Welcome back to Supachat</h1>
          <p className="text-muted-foreground">Enter your credentials to access your account</p>
        </div>
        
        <AuthForm type="login" />

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don't have an account?{' '}
          <Link href="/signup" className="font-medium text-primary hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
