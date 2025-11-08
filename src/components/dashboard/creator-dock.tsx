
'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Brush, LogOut, Settings, Store, User } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useUser, useAuth } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import CovoLogo from '../covo-logo';
import { Button } from '../ui/button';
import { useRouter } from 'next/navigation';

const navItems = [
  { href: '/dashboard/creator/moodboard', label: 'Moodboard', icon: Brush },
  { href: '/dashboard/creator/brands', label: 'Brands', icon: Store },
];

export function CreatorDashboardDock() {
  const pathname = usePathname();
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/login');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center p-2">
      <div className="flex items-center justify-between w-full max-w-lg p-2 rounded-full bg-background/50 backdrop-blur-lg border shadow-lg">
        <Link href="/" className="pl-2">
          <CovoLogo className="text-2xl" />
        </Link>
        <nav className="flex items-center gap-2">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link href={href} key={href} className="relative px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                <Icon className="w-5 h-5 mx-auto mb-1" />
                <span>{label}</span>
                {isActive && (
                  <motion.div
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                    layoutId="underline"
                  />
                )}
              </Link>
            );
          })}
        </nav>
        <div className="pr-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="overflow-hidden rounded-full h-9 w-9"
              >
                <Avatar>
                  <AvatarImage src={user?.photoURL || undefined} alt={user?.displayName || ''} />
                  <AvatarFallback>
                    <User />
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                <div className="font-medium">{user?.displayName || 'My Account'}</div>
                <div className="text-xs text-muted-foreground font-normal">{user?.email}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
