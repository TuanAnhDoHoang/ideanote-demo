'use client';

import * as React from 'react';
import { Project } from '@/lib/data';
import { useAuth } from './auth-context';

interface ProjectContextType {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  addProject: (project: Project) => void;
  isLoading: boolean;
  refreshProjects: () => Promise<void>;
}

const ProjectContext = React.createContext<ProjectContextType | undefined>(
  undefined
);

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const { token, isAuthenticated } = useAuth();
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  const loadProjects = React.useCallback(async () => {
    if (!isAuthenticated || !token) {
      setProjects([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/projects', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.projects) {
          setProjects(
            data.projects.map((p: any) => ({
              id: p.id,
              name: p.name,
              description: p.description || p.ideaDescription || '',
            }))
          );
        }
      }
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, token]);

  React.useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const updateProject = React.useCallback(
    async (id: string, updates: Partial<Project>) => {
      if (!token) return;
      try {
        const response = await fetch(`/api/projects/${id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updates),
        });
        if (response.ok) {
          setProjects((prev) =>
            prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
          );
        }
      } catch (error) {
        console.error('Error updating project:', error);
      }
    },
    [token]
  );

  const deleteProject = React.useCallback(
    async (id: string) => {
      if (!token) return;
      try {
        const response = await fetch(`/api/projects/${id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.ok) {
          setProjects((prev) => prev.filter((p) => p.id !== id));
        }
      } catch (error) {
        console.error('Error deleting project:', error);
      }
    },
    [token]
  );

  const addProject = React.useCallback((project: Project) => {
    setProjects((prev) => [...prev, project]);
  }, []);

  const refreshProjects = React.useCallback(async () => {
    await loadProjects();
  }, [loadProjects]);

  return (
    <ProjectContext.Provider
      value={{
        projects,
        setProjects,
        updateProject,
        deleteProject,
        addProject,
        isLoading,
        refreshProjects,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjects() {
  const context = React.useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
}
