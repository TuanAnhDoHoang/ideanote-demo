'use client'
import IdeaNoteLayout from '@/components/ideanote/ideanote-layout';
import { IdeaView } from '@/components/ideanote/idea-view';
import { Dashboard } from '@/components/ideanote/dashboard';
import { useProjects } from '@/contexts/project-context';
import { useSearchParams } from 'next/navigation';

export default function Home() {
  const searchParams = useSearchParams();
  const currentProjectId = searchParams?.get('project');
  const { projects, isLoading } = useProjects();

  // Show dashboard if no project is selected
  if (!currentProjectId) {
    return (
      <IdeaNoteLayout>
        <Dashboard />
      </IdeaNoteLayout>
    );
  }

  // Show loading state while projects are being loaded
  if (isLoading) {
    return (
      <IdeaNoteLayout>
        <div className="flex items-center justify-center h-full">
          <p className="text-muted-foreground">Loading project...</p>
        </div>
      </IdeaNoteLayout>
    );
  }

  const currentProject = projects.find((p) => p.id === currentProjectId);

  // Show dashboard if project not found
  if (!currentProject) {
    return (
      <IdeaNoteLayout>
        <Dashboard />
      </IdeaNoteLayout>
    );
  }

  return (
    <IdeaNoteLayout>
      <IdeaView project={currentProject} />
    </IdeaNoteLayout>
  );
}
