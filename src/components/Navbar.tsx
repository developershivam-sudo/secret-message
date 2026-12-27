'use client'

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSession, signOut } from 'next-auth/react';
import { useTheme } from 'next-themes';
import { User } from 'next-auth';
import { Moon, Sun } from 'lucide-react';
import { Button } from './ui/button';

const Navbar = () => {
  const { data: session } = useSession();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const user: User = session?.user as User;
  const isDark = mounted && resolvedTheme === 'dark';

  // Keep the theme control disabled until client-side theme state is hydrated.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  return (
    <nav className="sticky top-0 z-50 border-b bg-background/95 px-4 shadow-sm backdrop-blur">
      <div className="container mx-auto flex min-h-[72px] items-center justify-between gap-4">
        <Link className="flex items-center gap-2 text-lg font-bold tracking-tight" href="/">
          <Image src="/icon.svg" alt="" aria-hidden="true" width={32} height={32} />
          <span>Secret Message</span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-4">
          {session && (
            <span className="hidden text-sm text-muted-foreground dark:text-white sm:inline">
              Welcome, {user?.username || user?.email}
            </span>
          )}
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            disabled={!mounted}
          >
            {isDark ? <Sun /> : <Moon />}
          </Button>
          {session ? (
            <Button className="cursor-pointer" onClick={() => signOut()}>
              Logout
            </Button>
          ) : (
            <Button asChild className="cursor-pointer">
              <Link href="/sign-in">Login</Link>
            </Button>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar