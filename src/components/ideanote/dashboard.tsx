'use client';

import * as React from 'react';
import { Button } from '../ui/button';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useProjects } from '@/contexts/project-context';
import { useAuth } from '@/contexts/auth-context';

export function Dashboard({ onNewProject, onLogin }: { onNewProject: () => void; onLogin: () => void; }) {
  const router = useRouter();
  const { projects } = useProjects();
  const { isAuthenticated } = useAuth();
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleGetStarted = () => {
    if (!isAuthenticated) {
      onLogin();
    } else {
      if (projects && projects.length > 0) {
        router.push(`/?project=${projects[0].id}`);
      } else {
        onNewProject();
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-full p-8 bg-gray-50/50">
      <div
        className={`w-full max-w-4xl mx-auto text-center transition-all duration-1000 ${ 
          isVisible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-10'
        }`}
      >
        <h1 className="text-5xl md:text-6xl font-bold text-gray-800">
          Welcome to IdeaNote
        </h1>
        <p className="mt-4 text-xl md:text-2xl text-gray-500 max-w-2xl mx-auto">
          Your all-in-one platform to capture, develop, and bring your ideas to life.
        </p>
        <div className="mt-10">
          <Button
            size="lg"
            onClick={handleGetStarted}
            className="text-lg px-8 py-6 h-auto bg-indigo-600 hover:bg-indigo-700"
          >
            Get Started
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
