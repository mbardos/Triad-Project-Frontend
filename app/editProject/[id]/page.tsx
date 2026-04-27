'use client';

import { useState, useEffect } from 'react';
import { Project } from '@/app/DTOs/Project';
import { useParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import AuthorizeView from '@/app/Components/AuthroizeView';
 
export default function EditProjectPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const projectId = id || '';
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [originalTitle, setOriginalTitle] = useState('');
  const [originalDescription, setOriginalDescription] = useState('');
  const [projectError, setProjectError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [detailsChanged, setDetailsChanged] = useState(false);
  const [editedByUserName, setEditedByUserName] = useState<string | null>(null);
  const [createdByUserName, setCreatedByUserName] = useState<string>("USERNOTFOUND");

  useEffect(() => {
      fetchUserInfo();
      fetchProjectDetails();
    }, []);

  const handleTitleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(event.target.value);
    if (event.target.value !== originalTitle){
        setDetailsChanged(true);
    } else{
        setDetailsChanged(false);
    }
  };

  const handleDescriptionChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDescription(event.target.value);
    if (event.target.value !== originalDescription){
        setDetailsChanged(true);
    } else{
        setDetailsChanged(false);
    }
  };

  const fetchProjectDetails = async () => {
    try {
        const apiEndpoint = process.env.NEXT_PUBLIC_PROJECT_INDIVIDUAL_API_ENDPOINT;
  
        if (!apiEndpoint) {
            setProjectError('Get Project API endpoint not configured');
            return;
        }
        
        console.log(`Fetching project details for project ID: ${projectId} from endpoint: ${apiEndpoint}${projectId}`);

        const response = await fetch(`${apiEndpoint}${projectId}`);
        const project = await response.json();
        setTitle(project.name);
        setDescription(project.description);
        setCreatedByUserName(project.createdUserName);
        setOriginalTitle(project.name);
        setOriginalDescription(project.description);
        } 
        catch (err) {
            setProjectError(err instanceof Error ? err.message : 'Failed to fetch project details');
        } 
    };


  const fetchUserInfo = async () => {
    try{
        const getEmailApiEndpoint = process.env.NEXT_PUBLIC_GET_USER_EMAIL_API_ENDPOINT;

        if (!getEmailApiEndpoint) {
          setProjectError('Get Email API endpoint not configured');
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

        setEditedByUserName(emailData.email || "USERNOTFOUND");

    } catch(err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to fetch user info';
        console.error('Error fetching user info:', errorMsg);
        setProjectError(errorMsg);
    }
  };

  const handleUpdateProject = async () => {
      // Validate required fields
      if (!title.trim()) {
        setProjectError('Project name is required');
        return;
      }
  
      setProjectError(null);
      setIsSubmitting(true);
  
      try {
        const projectData: Project = {
          id: parseInt(projectId), // Assuming projectId is a string that can be parsed to a number
          name: title,
          description: description,
          createdUserName: createdByUserName, // Placeholder, replace with actual user ID
          editedUserName: editedByUserName, // Placeholder, replace with actual user ID
        };
  
        const apiEndpoint = process.env.NEXT_PUBLIC_UPDATE_PROJECT_API_ENDPOINT;
  
        if (!apiEndpoint) {
          setProjectError('Project update API endpoint not configured');
          setIsSubmitting(false);
          return;
        }
  
        const response = await fetch(apiEndpoint, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(projectData),
        });
  
        if (!response.ok) {
          throw new Error(`Failed to update project: ${response.statusText}`);
        }
  
        alert('Project updated successfully!');
      } catch (err) {
        setProjectError(err instanceof Error ? err.message : 'Failed to update project');
      } finally {
        setIsSubmitting(false);
        setOriginalTitle(title);
        setOriginalDescription(description);
        setDetailsChanged(false);
        
      }
    };

    const handleDeleteProject = async () => {

        const apiEndpoint = process.env.NEXT_PUBLIC_DELETE_PROJECT_API_ENDPOINT;
        
        if (!apiEndpoint) {
          setProjectError('Project delete API endpoint not configured');
          return;
        }

        try {
            const response = await fetch(`${apiEndpoint}/${projectId}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error(`Failed to delete project: ${response.statusText}`);
            }

            alert('Project deleted successfully!');

            router.push('/board/'); // Redirect to the board page after deletion
        } catch (err) {
            setProjectError(err instanceof Error ? err.message : 'Failed to delete project');
        }
    };
 
  return (
    <AuthorizeView>
      <div className="min-h-screen bg-gray-100">
        <div className="p-6">
            <button
            onClick={() => router.push('/projects')}
            className="mb-6 text-indigo-600 hover:text-indigo-800 hover:underline font-semibold text-sm"
            >
            ← Back to Projects Page
            </button>
        </div>
        <div className="flex items-center justify-center min-h-screen" style={{marginTop: '-100px'}}>
          <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
            <h1 className="text-2xl font-bold mb-6 text-center">Edit Project</h1>
            <div>
                <div style={{ fontSize: '18px' }}>
                <p className="text-sm text-gray-700">
                    Project Name:
                </p>
                <input 
                    type="text" 
                    value={title}
                    onChange={handleTitleChange}
                    placeholder="*Required*"
                    className="blank-input"
                    style={{
                    border: '1px solid gray',
                    width: '100%',
                    padding: '0.5rem',
                    textAlign: 'left',
                    outline: 'none',
                    boxSizing: 'border-box',
                    }}
                />
                <p className="text-sm text-gray-600">
                    Your answer: <span className="font-semibold">{title}</span>
                </p>
                </div>
                <section style={{ marginTop: '15px' }}>
                <p className="text-sm text-gray-700">
                    Description:
                </p>
                <textarea 
                    value={description} 
                    onChange={handleDescriptionChange} 
                    className="border p-2 w-full"
                />
                <p>Character count: {description.length}</p>
                </section>
            </div>
            <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
                <div>
                    {projectError && (
                    <p className="text-sm text-red-600 mb-4 p-2 bg-red-50 rounded">
                    {projectError}
                    </p>
                    )}
                    <button
                    onClick={handleUpdateProject}
                    disabled={!title.trim() || isSubmitting || !detailsChanged}
                    className={`flex h-12 w-full items-center justify-center rounded-full border border-solid px-5 transition-colors ${
                        !title.trim() || isSubmitting || !detailsChanged
                        ? 'border-gray-300 bg-gray-200 text-gray-500 cursor-not-allowed'
                        : 'border-black/[.08] hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a]'
                    } md:w-[158px]`}
                    >
                    {isSubmitting ? 'Updating...' : 'Update'}
                    </button>
                </div>
                <button
                    onClick={handleDeleteProject}
                    className={`flex h-12 w-full items-center justify-center rounded-full border border-solid px-5 transition-colors ${
                    'border-black/[.08] hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a]'
                    } md:w-[158px]`}
                    >
                    {isSubmitting ? 'Deleting...' : 'Delete'}
                </button>
            </div>
          </div>
        </div>
      </div>
    </AuthorizeView>
  )
}