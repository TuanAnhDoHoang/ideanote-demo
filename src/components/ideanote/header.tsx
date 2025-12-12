'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  LogIn,
  User,
  LogOut,
  LayoutDashboard,
  Code,
  Store,
  Bell,
  Menu,
  PanelLeft,
} from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { usePathname, useSearchParams } from 'next/navigation';
import { Logo } from './logo';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useProjects } from '@/contexts/project-context';
import { toast } from '@/hooks/use-toast';

interface HeaderProps {
  onNewProject: () => void;
  onLogin: () => void;
  showSidebar?: boolean;
  sidebarContent?: React.ReactNode;
}

export function Header({ onNewProject, onLogin, showSidebar, sidebarContent }: HeaderProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const { projects } = useProjects();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentProjectId = searchParams.get('project');
  const isMobile = useIsMobile();

  const handleDevelopClick = () => {
    if (isAuthenticated) {
      if (projects.length === 0) {
        onNewProject();
      } else {
        window.location.href = `/?project=${projects[0].id}`;
      }
    }
  };

  const navLinks = [
    {
      name: 'Dashboard',
      href: '/',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      name: 'Develop',
      href: '#',
      icon: <Code className="w-4 h-4" />,
      onClick: handleDevelopClick,
      disabled: !isAuthenticated
    },
    {
      name: 'Community',
      href: '/marketplace',
      icon: <Store className="w-4 h-4" />,
    },
  ];

  const renderNavLinks = () => {
    return navLinks.map((link) => {
      const isActive =
        (link.name === 'Dashboard' && pathname === '/' && !currentProjectId) ||
        (link.name === 'Develop' && !!currentProjectId) ||
        (link.name === 'Community' && pathname === link.href);

      const linkElement = (
        <Button
          asChild={!link.disabled}
          variant={isActive ? 'secondary' : 'ghost'}
          size="sm"
          className="rounded-full flex items-center gap-2"
          onClick={link.onClick}
          disabled={link.disabled}
        >
          <span className="flex items-center gap-2">
            {link.icon}
            <span>{link.name}</span>
          </span>
        </Button>
      );

      return link.href === '#' ? (
        <div key={link.name}>{linkElement}</div>
      ) : (
        <Link key={link.name} href={link.href} passHref>
          {linkElement}
        </Link>
      );
    });
  }

  const handleCopyAddress = () => {
    if (isAuthenticated && user) {
      navigator.clipboard.writeText(user.walletAddress ?? user.username ?? '');
      toast({
        variant: 'default',
        title: 'Copy success',
        description: `Copy user ${user.walletAddress? 'address' : 'username'} successfully`,
      })
    }
    else{
      toast({
        variant: 'destructive',
        title: 'Copy failure',
        description: `Copy failure`,
      })
    }
  }

  const renderUserAuth = () => {
    return isAuthenticated ? (
      <>
        <Button variant="ghost" size="icon">
          <Bell className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-3">
          <User className="h-8 w-8 rounded-full bg-gray-200 p-1" />
          <div>
            <div className="font-medium text-sm truncate max-w-[100px] hover:cursor-pointer" onClick={handleCopyAddress}>
              {user?.username || 'User'}
            </div>
            {user?.walletAddress && (
              <div className="text-xs text-gray-500 hover:cursor-pointer" onClick={handleCopyAddress}>
                {user.walletAddress.slice(0, 6)}...
                {user.walletAddress.slice(-4)}
              </div>
            )}
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={logout}>
          <LogOut className="h-5 w-5" />
        </Button>
      </>
    ) : (
      <Button variant="default" onClick={onLogin}>
        <LogIn className="h-4 w-4 mr-2" />
        Login
      </Button>
    );
  }

  return (
    <header className="flex items-center justify-between px-2 md:px-6 py-3 border-b bg-white sticky top-0 z-20">
      <div className="flex items-center gap-2 md:gap-4">
        {isMobile && showSidebar && (
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <PanelLeft className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-full">
              {sidebarContent}
            </SheetContent>
          </Sheet>
        )}
        <Logo />
        <span className="font-bold text-lg hidden md:inline">IdeaNote</span>
      </div>

      {!isMobile && (
        <nav className="flex items-center gap-2 p-1 rounded-full bg-gray-100/80">
          {renderNavLinks()}
        </nav>
      )}

      <div className="flex items-center gap-2 md:gap-4">
        {!isMobile && renderUserAuth()}

        {isMobile && (
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full">
              <SheetHeader>
                <Logo />
              </SheetHeader>
              <div className="flex flex-col gap-4 py-8">
                <nav className="flex flex-col gap-2">
                  {renderNavLinks()}
                </nav>
                <div className="flex flex-col gap-4 border-t pt-4">
                  {renderUserAuth()}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        )}
      </div>
    </header>
  );
}
