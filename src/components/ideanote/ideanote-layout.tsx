'use client';
import * as React from 'react';
import { SidebarProvider, Sidebar, SidebarContent, SidebarInset } from '@/components/ui/sidebar';
import { useIsMobile } from '@/hooks/use-mobile';
import { Header } from './header';

interface IdeaNoteLayoutProps {
  onNewProject: () => void;
  onLogin: () => void;
  showSidebar: boolean;
  sidebarContent: React.ReactNode;
  children: React.ReactNode;
}

export default function IdeaNoteLayout({ onNewProject, onLogin, showSidebar, sidebarContent, children }: IdeaNoteLayoutProps) {
  const isMobile = useIsMobile();

  return (
    <div className="flex flex-col h-screen bg-gray-50/50">
      <Header onNewProject={onNewProject} onLogin={onLogin} />
      <div className="flex flex-1 overflow-hidden">
        {showSidebar ? (
          <SidebarProvider defaultOpen={!isMobile}>
            <Sidebar collapsible="icon" className="h-full bg-card border-r">
              <SidebarContent className="pt-12">
                {sidebarContent}
              </SidebarContent>
            </Sidebar>
            <SidebarInset className="h-full overflow-y-auto">
              {children}
            </SidebarInset>
          </SidebarProvider>
        ) : (
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        )}
      </div>
    </div>
  );
}
