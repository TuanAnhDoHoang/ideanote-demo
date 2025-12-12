'use client';

import * as React from 'react';
import { useProjects } from '@/contexts/project-context';
import { Button } from '../ui/button';
import { PlusCircle, FileText, Pencil, Trash } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Skeleton } from '../ui/skeleton';
import { Input } from '../ui/input';

interface ProjectSidebarProps {
  onNewProject: () => void;
}

export function ProjectSidebar({ onNewProject }: ProjectSidebarProps) {
  const { projects, isLoading, updateProject, deleteProject } = useProjects();
  const searchParams = useSearchParams();
  const currentProjectId = searchParams.get('project');
  const [editingProjectId, setEditingProjectId] = React.useState<string | null>(null);
  const [newProjectName, setNewProjectName] = React.useState('');

  const handleRenameClick = (projectId: string, currentName: string) => {
    setEditingProjectId(projectId);
    setNewProjectName(currentName);
  };

  const handleRenameCancel = () => {
    setEditingProjectId(null);
    setNewProjectName('');
  };

  const handleRenameSave = async (projectId: string) => {
    if (newProjectName.trim() === '') return;
    await updateProject(projectId, { name: newProjectName });
    setEditingProjectId(null);
    setNewProjectName('');
  };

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
                        <div key={project.id} className="flex items-center group">
                            {editingProjectId === project.id ? (
                                <div className="flex-1 pr-2">
                                    <Input
                                        value={newProjectName}
                                        onChange={(e) => setNewProjectName(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleRenameSave(project.id)}
                                        className="h-8"
                                    />
                                     <div className="flex justify-end space-x-2 mt-2">
                                        <Button size="sm" variant="outline" onClick={handleRenameCancel}>Cancel</Button>
                                        <Button size="sm" onClick={() => handleRenameSave(project.id)}>Save</Button>
                                    </div>
                                </div>
                            ) : (
                                <Link key={project.id} href={`/?project=${project.id}`} passHref className="flex-1">
                                    <Button
                                        variant={currentProjectId === project.id ? 'secondary' : 'ghost'}
                                        className="w-full justify-start"
                                    >
                                        <FileText className="w-4 h-4 mr-2 flex-shrink-0" />
                                        <span className="truncate">{project.name}</span>
                                    </Button>
                                </Link>
                            )}
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center ml-2">
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleRenameClick(project.id, project.name)}>
                                    <Pencil className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => deleteProject(project.id)}>
                                    <Trash className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </nav>
            )}
        </div>
    </div>
  );
}
