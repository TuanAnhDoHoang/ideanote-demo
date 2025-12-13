'use client'
import * as React from 'react';
import IdeaNoteLayout from '@/components/ideanote/ideanote-layout';
import { IdeaView } from '@/components/ideanote/idea-view';
import { Dashboard } from '@/components/ideanote/dashboard';
import { useProjects } from '@/contexts/project-context';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
//sui
import '@mysten/dapp-kit/dist/index.css';
import { SuiClientProvider, useAccounts, WalletProvider } from '@mysten/dapp-kit';
import { getFullnodeUrl } from '@mysten/sui/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ProjectSidebar } from '@/components/ideanote/project-sidebar';
import { LoginDialog } from '@/components/ideanote/login-dialog';
import RegisterEnokiWallets from '@/components/enoki/registerEnoki';

function App() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { projects, isLoading, refreshProjects } = useProjects();
  const { isAuthenticated, token } = useAuth();

  const [isNewProjectDialogOpen, setIsNewProjectDialogOpen] = React.useState(false);
  const [isLoginDialogOpen, setIsLoginDialogOpen] = React.useState(false);
  const [newProjectName, setNewProjectName] = React.useState('');
  const [newProjectDescription, setNewProjectDescription] = React.useState('');

  const currentProjectId = searchParams?.get('project');
  const currentProject = projects.find((p) => p.id === currentProjectId);
  const showSidebar = !!(currentProjectId && currentProject);

  const handleNewProject = () => {
    setIsNewProjectDialogOpen(true);
  };

  const handleOpenLoginDialog = () => {
    setIsLoginDialogOpen(true);
  };

  const handleCreateProject = async () => {
    if (newProjectName.trim() && isAuthenticated && token) {
      try {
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
          await refreshProjects();
          setNewProjectName('');
          setNewProjectDescription('');
          setIsNewProjectDialogOpen(false);
          router.push(`/?project=${data.project.id}`);
        } else {
          throw new Error(data.error || 'Failed to create project');
        }
      } catch (error: any) {
        console.error('Error creating project:', error);
      }
    }
  };

  const mainContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-full">
          <p className="text-muted-foreground">Loading projects...</p>
        </div>
      );
    }

    if (!currentProject) {
      return <Dashboard onNewProject={handleNewProject} onLogin={handleOpenLoginDialog} />;
    }

    return <IdeaView project={currentProject} />;
  };

  return (
    <>
      <IdeaNoteLayout
        onNewProject={handleNewProject}
        onLogin={handleOpenLoginDialog}
        showSidebar={showSidebar}
        sidebarContent={showSidebar ? <ProjectSidebar onNewProject={handleNewProject} /> : null}
      >
        {mainContent()}
      </IdeaNoteLayout>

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
              onClick={() => setIsNewProjectDialogOpen(false)}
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

      <LoginDialog open={isLoginDialogOpen} onOpenChange={setIsLoginDialogOpen} />
    </>
    
  );
}

const queryClient = new QueryClient();
const networks = {
  testnet: { url: getFullnodeUrl('testnet') },
  mainnet: { url: getFullnodeUrl('mainnet') },
}
const Home = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <SuiClientProvider networks={networks} defaultNetwork="testnet">
        <RegisterEnokiWallets/>
        <WalletProvider autoConnect={true}>
          <App />
        </WalletProvider>
      </SuiClientProvider>
    </QueryClientProvider>
  );
};

export default Home;
