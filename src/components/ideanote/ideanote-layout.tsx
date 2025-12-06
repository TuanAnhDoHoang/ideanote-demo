'use client';
import * as React from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarInset,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
} from '@/components/ui/sidebar';
import { Logo } from './logo';
import { projects } from '@/lib/data';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '../ui/button';
import { PanelLeft } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { useSidebar } from '../ui/sidebar';

function CustomSidebarTrigger() {
    const { toggleSidebar } = useSidebar();
  return (
    <Button
      variant="ghost"
      size="icon"
      className="md:hidden fixed top-2 left-2 z-50 bg-background"
      onClick={toggleSidebar}
    >
      <PanelLeft />
      <span className="sr-only">Toggle Sidebar</span>
    </Button>
  );
}

function SidebarNavigation() {
  const searchParams = useSearchParams();
  const currentProjectId = searchParams.get('project') ?? '1';

  return (
    <SidebarMenu>
      <SidebarGroup>
        <SidebarGroupLabel>Projects</SidebarGroupLabel>
        {projects.map((project) => (
          <SidebarMenuItem key={project.id}>
            <Button
              asChild
              variant={
                currentProjectId === project.id ? 'secondary' : 'ghost'
              }
              className="w-full justify-start"
              isActive={currentProjectId === project.id}
            >
              <Link href={`/?project=${project.id}`}>{project.name}</Link>
            </Button>
          </SidebarMenuItem>
        ))}
      </SidebarGroup>
    </SidebarMenu>
  );
}

export default function IdeaNoteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isMobile = useIsMobile();
  return (
    <SidebarProvider defaultOpen={!isMobile}>
        <CustomSidebarTrigger />
        <Sidebar collapsible="icon">
            <SidebarHeader className="border-b">
                <div className="flex items-center gap-2 p-2">
                    <Logo />
                    <h1 className="font-headline text-lg font-bold">IdeaNote</h1>
                </div>
            </SidebarHeader>
            <SidebarContent>
                <SidebarNavigation />
            </SidebarContent>
        </Sidebar>
        <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  );
}
