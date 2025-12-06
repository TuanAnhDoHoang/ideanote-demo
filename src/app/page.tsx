import IdeaNoteLayout from '@/components/ideanote/ideanote-layout';
import { IdeaView } from '@/components/ideanote/idea-view';
import { projects, type Project } from '@/lib/data';

type HomePageProps = {
  searchParams?: {
    project?: string;
  };
};

export default function Home({ searchParams }: HomePageProps) {
  const currentProjectId = searchParams?.project ?? '1';
  const currentProject =
    projects.find((p) => p.id === currentProjectId) ?? projects[0];

  return (
    <IdeaNoteLayout>
      <IdeaView project={currentProject} />
    </IdeaNoteLayout>
  );
}
