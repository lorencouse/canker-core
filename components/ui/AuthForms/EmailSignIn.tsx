'use client';

import { withReturnPath } from '@/utils/auth-helpers/settings';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';

import { Button } from '@/components/ui/button';
import AuthField from './AuthField';
import AuthLinks from './AuthLinks';
import CreateAccount from './CreateAccount';
import { signInWithEmail } from '@/utils/auth-helpers/server';
import { handleRequest } from '@/utils/auth-helpers/client';
import { BusyIcon } from '@/components/ui/busy-icon';

interface EmailSignInProps {
  allowPassword: boolean;
  redirectMethod: string;
  disableButton?: boolean;
  /** In-app path the magic link lands on. */
  next: string;
}

export default function EmailSignIn({
  allowPassword,
  redirectMethod,
  disableButton,
  next
}: EmailSignInProps) {
  const clientRouter = useRouter();
  const router = redirectMethod === 'client' ? clientRouter : null;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    setIsSubmitting(true);
    await handleRequest(e, signInWithEmail, router);
    setIsSubmitting(false);
  };

  return (
    <div>
      <form noValidate onSubmit={handleSubmit} className="grid gap-4">
        <input type="hidden" name="next" value={next} />
        <AuthField
          id="email"
          name="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          hint="We'll send a link that signs you in. No password needed."
        />
        <Button
          type="submit"
          size="touch"
          disabled={disableButton || isSubmitting}
        >
          <BusyIcon busy={isSubmitting} />
          {isSubmitting ? 'Sending' : 'Send sign-in link'}
        </Button>
      </form>
      <AuthLinks
        links={[
          ...(allowPassword
            ? [
                {
                  href: withReturnPath('/signin/password_signin', next),
                  label: 'Sign in with a password'
                }
              ]
            : [])
        ]}
      />
      <CreateAccount next={next} />
    </div>
  );
}
