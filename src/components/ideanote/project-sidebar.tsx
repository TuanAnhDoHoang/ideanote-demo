'use client';

import * as React from 'react';
import { useProjects } from '@/contexts/project-context';
import { Button } from '../ui/button';
import { PlusCircle, FileText } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Skeleton } from '../ui/skeleton';

interface ProjectSidebarProps {
  onNewProject: () => void;
}

export function ProjectSidebar({ onNewProject }: ProjectSidebarProps) {
  const { projects, isLoading } = useProjects();
  const searchParams = useSearchParams();
  const currentProjectId = searchParams.get('project');

  return (
    <div className="p-4 flex flex-col h-full">
        <Button variant="outline" onClick={onNewProject} className="mb-4">
            <PlusCircle className="w-4 h-4 mr-2" />
            New Project
        </Button>
        <h2 className="text-lg font-semibold mb-2 px-2">Projects</h2>
        <div className="flex-1 overflow-y-auto">
            {isLoading ? (
                <div className="space-y-2">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                </div>
            ) : projects.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center p-4">No projects yet. Create one to get started!</p>
            ) : (
                <nav className="grid gap-1">
                    {projects.map(project => (
                        <Link key={project.id} href={`/?project=${project.id}`} passHref>
                            <Button
                                variant={currentProjectId === project.id ? 'secondary' : 'ghost'}
                                className="w-full justify-start"
                            >
                                <FileText className="w-4 h-4 mr-2 flex-shrink-0" />
                                <span className="truncate">{project.name}</span>
                            </Button>
                        </Link>
                    ))}
                </nav>
            )}
        </div>
    </div>
  );
}
