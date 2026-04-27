'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Project } from '@/app/DTOs/Project';
import AuthorizeView from '../Components/AuthroizeView';

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [userName, setUserName] = useState<string>("USERNOTFOUND");

  useEffect(() => {
    fetchUserInfo()
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const apiEndpoint = process.env.NEXT_PUBLIC_PROJECTS_API_ENDPOINT;

      if (!apiEndpoint) {
        setError('Projects API endpoint not configured');
        setLoading(false);
        return;
      }

      const response = await fetch(apiEndpoint, {
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch projects: ${response.statusText}`);
      }

      const data = await response.json();
      const projectsList = Array.isArray(data) ? data : data.projects || [];

      setProjects(projectsList);
      setError(null);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch projects';
      console.error('Error fetching projects:', errorMsg);
      setError(errorMsg);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserInfo = async () => {
    try{
        const getEmailApiEndpoint = process.env.NEXT_PUBLIC_GET_USER_EMAIL_API_ENDPOINT;

        if (!getEmailApiEndpoint) {
          setError('Get Email API endpoint not configured');
          return;
        }
        
        const emailResponse = await fetch(getEmailApiEndpoint, {
          credentials: 'include',
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        
        if (!emailResponse.ok){
            const responseText = await emailResponse.text();
            throw new Error(`Failed to get User Email: ${emailResponse.status} ${emailResponse.statusText} - ${responseText}`);
        }

        const emailData = await emailResponse.json();

        console.log('User ID Data: ', emailData);

        setUserName(emailData.email || "USERNOTFOUND");

    } catch(err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to fetch user info';
        console.error('Error fetching user info:', errorMsg);
        setError(errorMsg);
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    if (!window.confirm('Are you sure you want to delete this project?')) {
      return;
    }

    setDeletingId(projectId);

    try {
      const apiEndpoint = process.env.NEXT_PUBLIC_DELETE_PROJECT_API_ENDPOINT;

      if (!apiEndpoint) {
        setError('Delete Project API endpoint not configured');
        setDeletingId(null);
        return;
      }

      const response = await fetch(`${apiEndpoint}/${projectId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error(`Failed to delete project: ${response.statusText}`);
      }

      // Remove the project from the list
      setProjects(projects.filter(p => p.id !== projectId));
      alert('Project deleted successfully!');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete project';
      console.error('Error deleting project:', errorMsg);
      setError(errorMsg);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AuthorizeView>
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <a
            href="/board"
            className="text-indigo-600 hover:text-indigo-800 hover:underline font-semibold text-sm"
          >
            ← Back to Board
          </a>
          <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
          <a
            href="/create"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            + Create Project
          </a>
        </div>

        {loading ? (
          <p className="text-center text-gray-600">Loading projects...</p>
        ) : error ? (
          <p className="text-center text-red-600">Error: {error}</p>
        ) : projects.length === 0 ? (
          <p className="text-center text-gray-600">No projects found.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div
                key={project.id}
                className="bg-white rounded-lg shadow-md p-6 flex flex-col"
              >
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  {project.name}
                </h2>
                <p className="text-gray-600 text-sm mb-4 flex-grow">
                  {project.description}
                </p>
                <div className="flex gap-2 justify-end">
                  <a
                    href={`/editProject/${project.id}`}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-1 px-3 text-sm rounded transition-colors"
                  >
                    Edit
                  </a>
                  <button
                    onClick={() => handleDeleteProject(project.id)}
                    disabled={deletingId === project.id}
                    className="bg-red-600 hover:bg-red-700 text-white font-semibold py-1 px-3 text-sm rounded transition-colors disabled:bg-red-400 disabled:cursor-not-allowed"
                  >
                    {deletingId === project.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </AuthorizeView>
  );
}
