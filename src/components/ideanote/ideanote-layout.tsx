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
import { Project } from '@/lib/data';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useProjects } from '@/contexts/project-context';
import { useAuth } from '@/contexts/auth-context';
import { LoginDialog } from './login-dialog';
import { Button } from '../ui/button';
import { PanelLeft, Pencil, Check, X, LogIn, LogOut, User, Trash } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { useSidebar } from '../ui/sidebar';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';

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

function SidebarNavigation(props: {
  pros: Project[];
  onUpdateProject: (id: string, name: string) => void;
  onDeleteProject: (id: string, name: string) => void;
}) {
  const searchParams = useSearchParams();
  const currentProjectId = searchParams.get('project');
  const pros = props.pros;
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editName, setEditName] = React.useState('');

  const handleStartEdit = (project: Project) => {
    setEditingId(project.id);
    setEditName(project.name);
  };

  const handleSaveEdit = (id: string) => {
    if (editName.trim()) {
      props.onUpdateProject(id, editName.trim());
    }
    setEditingId(null);
    setEditName('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName('');
  };

  const handleDeleteProject = (id: string, name: string) => {
    props.onDeleteProject(id, name);
  };
  return (
    <SidebarMenu>
      <SidebarGroup>
        <SidebarGroupLabel>Projects</SidebarGroupLabel>
        {pros.length === 0 ? (
          <div className="px-2 py-4 text-sm text-muted-foreground text-center">
            No projects yet. Create one to get started!
          </div>
        ) : (
          pros.map((project) => (
            <SidebarMenuItem key={project.id}>
              {editingId === project.id ? (
                <div className="flex items-center gap-1 w-full px-2 py-1.5">
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleSaveEdit(project.id);
                      } else if (e.key === 'Escape') {
                        handleCancelEdit();
                      }
                    }}
                    className="h-8 flex-1 text-sm"
                    autoFocus
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleSaveEdit(project.id)}
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={handleCancelEdit}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-1 group w-full">
                  <Button
                    asChild
                    variant={
                      currentProjectId === project.id ? 'secondary' : 'ghost'
                    }
                    className="w-full justify-start flex-1"
                  >
                    <Link href={`/?project=${project.id}`}>{project.name}</Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.preventDefault();
                      handleStartEdit(project);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                    onClick={(e) => {
                      e.preventDefault();
                      handleDeleteProject(project.id, project.name);
                    }}
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </SidebarMenuItem>
          ))
        )}
      </SidebarGroup>
    </SidebarMenu>
  );
}

export default function IdeaNoteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const { projects: listProject, addProject, updateProject, refreshProjects } = useProjects();
  const { user, isAuthenticated, logout, token } = useAuth();
  const [isNewProjectDialogOpen, setIsNewProjectDialogOpen] =
    React.useState(false);
  const [isLoginDialogOpen, setIsLoginDialogOpen] = React.useState(false);
  const [newProjectName, setNewProjectName] = React.useState('');
  const [newProjectDescription, setNewProjectDescription] = React.useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [projectToDelete, setProjectToDelete] = React.useState<{ id: string; name: string } | null>(null);

  const handleNewProject = () => {
    setIsNewProjectDialogOpen(true);
  };

  const handleCreateProject = async () => {
    if (newProjectName.trim()) {
      try {
        if (isAuthenticated && token) {
          // Save to server
          const response = await fetch('/api/projects', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              name: newProjectName.trim(),
              description: newProjectDescription.trim() || 'No description yet.',
            }),
          });

          const data = await response.json();

          if (response.ok && data.project) {
            // Refresh projects list from server
            await refreshProjects();
            setNewProjectName('');
            setNewProjectDescription('');
            setIsNewProjectDialogOpen(false);
            router.push(`/?project=${data.project.id}`);
          } else {
            throw new Error(data.error || 'Failed to create project');
          }
        } else {
          // Require authentication to create projects
          setIsNewProjectDialogOpen(false);
          setIsLoginDialogOpen(true);
        }
      } catch (error: any) {
        console.error('Error creating project:', error);
        // Show error but don't create local project
      }
    }
  };

  const handleUpdateProject = async (id: string, name: string) => {
    // Update local state immediately
    updateProject(id, { name });

    // Sync with server if authenticated
    if (isAuthenticated && token) {
      try {
        await fetch(`/api/projects/${id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name }),
        });
        // Refresh projects to ensure sync
        await refreshProjects();
      } catch (error) {
        console.error('Error updating project name:', error);
      }
    }
  };

  const handleDeleteProject = (id: string, name: string) => {
    setProjectToDelete({ id, name });
    setDeleteDialogOpen(true);
  };

  const confirmDeleteProject = async () => {
    if (!projectToDelete || !isAuthenticated || !token) {
      return;
    }

    try {
      const response = await fetch(`/api/projects/${projectToDelete.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: 'Project Deleted',
          description: `"${projectToDelete.name}" has been deleted.`,
        });

        // Check if the deleted project is currently being viewed
        const searchParams = new URLSearchParams(window.location.search);
        const currentProjectId = searchParams.get('project');
        
        if (currentProjectId === projectToDelete.id) {
          // Navigate to dashboard if viewing the deleted project
          router.push('/');
        }

        // Refresh projects list
        await refreshProjects();
      } else {
        throw new Error(data.error || 'Failed to delete project');
      }
    } catch (error: any) {
      console.error('Error deleting project:', error);
      toast({
        variant: 'destructive',
        title: 'Delete Failed',
        description: error.message || 'Failed to delete project. Please try again.',
      });
    } finally {
      setDeleteDialogOpen(false);
      setProjectToDelete(null);
    }
  };

  return (
    <SidebarProvider defaultOpen={!isMobile}>
      <CustomSidebarTrigger />
      <Sidebar collapsible="icon">
        <SidebarHeader className="border-b">
          <div className="flex items-center gap-2 p-2">
            <Logo />
            <h1 className="font-headline text-lg font-bold">IdeaNote</h1>
          </div>
          <div className="flex flex-col gap-2 p-2">
            {isAuthenticated ? (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <User className="h-3 w-3" />
                  <span className="truncate">
                    {user?.username || user?.walletAddress?.slice(0, 6) || 'User'}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="h-6 w-6 p-0"
                >
                  <LogOut className="h-3 w-3" />
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsLoginDialogOpen(true)}
                className="text-xs w-full"
              >
                <LogIn className="h-3 w-3 mr-1" />
                Login
              </Button>
            )}
            {isAuthenticated && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNewProject}
                  className="text-xs w-full"
                >
                  + New Project
                </Button>
                
            )}
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarNavigation
            pros={listProject}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
          />
        </SidebarContent>
      </Sidebar>
      <SidebarInset>{children}</SidebarInset>

      <LoginDialog open={isLoginDialogOpen} onOpenChange={setIsLoginDialogOpen} />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{projectToDelete?.name}"? This action cannot be undone and all project data will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteProject}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isNewProjectDialogOpen} onOpenChange={setIsNewProjectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
            <DialogDescription>
              Add a new project to organize your ideas.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="project-name">Project Name</Label>
              <Input
                id="project-name"
                placeholder="e.g., My Awesome App"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newProjectName.trim()) {
                    handleCreateProject();
                  }
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-description">Description (Optional)</Label>
              <Textarea
                id="project-description"
                placeholder="Describe your project idea..."
                value={newProjectDescription}
                onChange={(e) => setNewProjectDescription(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsNewProjectDialogOpen(false);
                setNewProjectName('');
                setNewProjectDescription('');
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateProject}
              disabled={!newProjectName.trim()}
            >
              Create Project
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}
