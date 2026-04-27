'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { text } from 'stream/consumers';
import { Task } from '@/app/DTOs/Task';
import { Project } from '@/app/DTOs/Project';
import { useRouter } from 'next/navigation';
import AuthorizeView from '@/app/Components/AuthroizeView';



export default function EditTaskPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const taskId = id || '';
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [originalTitle, setOriginalTitle] = useState('');
  const [originalDescription, setOriginalDescription] = useState('');
  const [originalProjectId, setOriginalProjectId] = useState<number | null>(null);
  const [originalState, setOriginalState] = useState('');
  const [errorLoading, setErrorLoading] = useState<string | null>(null);
  const [taskError, setTaskError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [detailsChanged, setDetailsChanged] = useState(false);
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedStateOption, setSelectedStateOption] = useState('');
  const [availableProjects, setAvailableProjects] = useState<Project[]>([]);
  const [editedByUserName, setEditedByUserName] = useState<string | null>(null);
  const [createdByUserName, setCreatedByUserName] = useState<string>("USERNOTFOUND");

  const stateOption = [
    {value: 'state1', label: 'New'},
    {value: 'state2', label: 'Ready'},
    {value: 'state3', label: 'In Development'},
    {value: 'state4', label: 'In Testing'},
    {value: 'state5', label: 'Testing Failed'},
    {value: 'state6', label: 'Done'},
  ];

  useEffect(() => {

    console.log('=== Edit Task Page Loaded ===');
    console.log('Cookies present:', document.cookie);
    
    fetchProjectsAndTaskDetails();
    fetchUserInfo();
  }, []);

  const handleTitleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const titleValue = event.target.value;
    setTitle(titleValue);
    if (titleValue !== originalTitle){
        setDetailsChanged(true);
    } else{
        setDetailsChanged(false);
    }
  };

  const handleDescriptionChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const descValue = event.target.value;
    setDescription(descValue);
    if (descValue !== originalDescription){
        setDetailsChanged(true);
    } else{
        setDetailsChanged(false);
    }
  };

  const handleStateChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const stateValue = event.target.value;
    setSelectedStateOption(stateValue);
    if (stateValue !== originalState){
        setDetailsChanged(true);
    } else{
        setDetailsChanged(false);
    }
  };

  const handleProjectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedProject(event.target.value);
    const projId = parseInt(event.target.value) || null; 
    if (projId !== originalProjectId){
        setDetailsChanged(true);
    } else{
        setDetailsChanged(false);
    }
  };

  const fetchUserInfo = async () => {
    try{
        const getEmailApiEndpoint = process.env.NEXT_PUBLIC_GET_USER_EMAIL_API_ENDPOINT;

        if (!getEmailApiEndpoint) {
          setErrorLoading('Get Email API endpoint not configured');
          setLoading(false);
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
        setErrorLoading(errorMsg);
    }
  };

  const fetchProjectsAndTaskDetails = async () => {
    const projectsParam: Project[] = [];
      try {
        const apiEndpoint = process.env.NEXT_PUBLIC_PROJECTS_API_ENDPOINT;
        
        if (!apiEndpoint) {
          setErrorLoading('Projects API endpoint not configured');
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
        const projects = Array.isArray(data) ? data : data.projects || [];
    
        projectsParam.push(...projects);
        console.log('Fetched projects:', projects);
        setAvailableProjects(projects);
        setErrorLoading(null);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to fetch projects';
        console.error('Error fetching projects:', errorMsg);
        setErrorLoading(errorMsg);
        setAvailableProjects([]);
      } finally {
        fetchTaskDetails(projectsParam);
      }
    };

  const fetchTaskDetails = async (availProjects: Project[]) => {
    try {
        const apiEndpoint = process.env.NEXT_PUBLIC_TASK_INDIVIDUAL_API_ENDPOINT;
  
        if (!apiEndpoint) {
            setTaskError('Get Task API endpoint not configured');
            return;
        }
        
        console.log(`Fetching task details for task ID: ${taskId} from endpoint: ${apiEndpoint}${taskId}`);

        const response = await fetch(`${apiEndpoint}${taskId}`, {
          credentials: 'include'
        });
        const task = await response.json();
        console.log('Fetched task details:', task);
        setTitle(task.name);
        setDescription(task.description);
        setCreatedByUserName((task.createdUserName))
        setOriginalTitle(task.name);
        setOriginalDescription(task.description);
        setOriginalProjectId(task.projectId);
        setOriginalState(stateOption.find(x => x.label === task.state)?.value || '');
        setSelectedProject(task.projectId ?? '');
        setSelectedStateOption(stateOption.find(x => x.label === task.state)?.value || '');
        } 
        catch (err) {
            setTaskError(err instanceof Error ? err.message : 'Failed to fetch task details');
        }
        finally{
            setLoading(false);
        }
    };

    const handleUpdateTask = async () => {
      // Validate required fields
      if (!title.trim()) {
        setTaskError('Task name is required');
        return;
      }
  
      setTaskError(null);
      setIsSubmitting(true);

      try {
        const taskData: Task = {
          id: parseInt(taskId), // Assuming projectId is a string that can be parsed to a number
          name: title,
          description: description,
          state: stateOption.find(x => x.value === selectedStateOption)?.label || 'New',
          projectId: parseInt(selectedProject) || null,
          createdUserName: createdByUserName, // Placeholder, replace with actual user ID
          editedUserName: editedByUserName, // Placeholder, replace with actual user ID
        };
  
        const apiEndpoint = process.env.NEXT_PUBLIC_UPDATE_TASK_API_ENDPOINT;
  
        if (!apiEndpoint) {
          setTaskError('Project update API endpoint not configured');
          setIsSubmitting(false);
          return;
        }
  
        const response = await fetch(apiEndpoint, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify(taskData),
        });
  
        if (!response.ok) {
          throw new Error(`Failed to update task: ${response.statusText}`);
        }
  
        alert('Task updated successfully!');
      } catch (err) {
        setTaskError(err instanceof Error ? err.message : 'Failed to update task');
      } finally {
        setIsSubmitting(false);
        setOriginalTitle(title);
        setOriginalDescription(description);
        setOriginalState(selectedStateOption);
        setOriginalProjectId(availableProjects.find(p => p.name === selectedProject)?.id || null);
        setDetailsChanged(false);
      }
    };

    const handleDeleteTask = async () => {
        const apiEndpoint = process.env.NEXT_PUBLIC_DELETE_TASK_API_ENDPOINT;
        
        if (!apiEndpoint) {
          setTaskError('Task delete API endpoint not configured');
          return;
        }

        try {
            const response = await fetch(`${apiEndpoint}/${taskId}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error(`Failed to delete task: ${response.statusText}`);
            }

            alert('Task deleted successfully!');

            router.push('/board/'); // Redirect to the board page after deletion
        } catch (err) {
            setTaskError(err instanceof Error ? err.message : 'Failed to delete task');
        }
    };
    
    return (
    <AuthorizeView>
        <div className="min-h-screen bg-gray-100">
        <div className="p-6">
            <button
            onClick={() => router.push('/board')}
            className="mb-6 text-indigo-600 hover:text-indigo-800 hover:underline font-semibold text-sm"
            >
            ← Back to Board
            </button>
        </div>
        <div className="flex items-center justify-center min-h-screen" style={{marginTop: '-100px'}}>
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
              <h1 className="text-2xl font-bold mb-6 text-center">Edit Task</h1>
                <div className="mb-4">
                </div>
                <div>
                  <div style={{ fontSize: '18px', marginTop: '15px' }}>
                    <p className="text-sm text-gray-700">
                      Select Project:
                    </p>
                      {loading ? (
                        <p className="text-sm text-gray-500">Loading projects...</p>
                        ) : errorLoading ? (
                        <p className="text-sm text-red-600">Error: {errorLoading}</p>
                      ) : (
                      <select
                      value={selectedProject}
                      onChange={handleProjectChange}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option key="empty" value="">Select a project</option>
                        {availableProjects.map((project) => (
                        <option key={project.id} value={project.id}>
                        {project.name}
                        </option>
                        ))}
                      </select>
                    )}
                <p className="text-sm text-gray-700" style={{ marginTop: '8px' }}>
                    Selected Project: <span className="font-semibold text-gray-900">{selectedProject ? availableProjects.find(p => p.id === Number(selectedProject))?.name || 'None' : 'None'}</span>
                </p>
                </div>
                <div style={{ fontSize: '18px', marginTop: '15px' }}>
                  <p className="text-sm text-gray-700">
                    Task Name:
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
                <div style={{ fontSize: '18px', marginTop: '15px' }}>
                  <p className="text-sm text-gray-700">
                    Task State:
                  </p>
                  <select
                    value={selectedStateOption}
                    onChange={handleStateChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option key="empty" value="">Select a state</option>
                      {stateOption.map((state) => (
                        <option key={state.value} value={state.value}>
                        {state.label}
                        </option>
                    ))}
                  </select>
                <p className="text-sm text-gray-600" style={{ marginTop: '8px' }}>
                    Selected State: <span className="font-semibold">{selectedStateOption ? stateOption.find(s => s.value === selectedStateOption)?.label || 'None' : 'None'}</span>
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
            <div>
                {taskError && (
                <p className="text-sm text-red-600 mb-4 p-2 bg-red-50 rounded">
                    {taskError}
                </p>
                )}
              <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
                <button
                    onClick={handleUpdateTask}
                    disabled={!title.trim() || !selectedStateOption || !detailsChanged ||isSubmitting}
                    className={`flex h-12 w-full items-center justify-center rounded-full border border-solid px-5 transition-colors ${
                    !title.trim() || !selectedStateOption || isSubmitting || !detailsChanged
                        ? 'border-gray-300 bg-gray-200 text-gray-500 cursor-not-allowed'
                        : 'border-black/[.08] hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a]'
                    } md:w-[158px]`}
                >
                    {isSubmitting ? 'Updating...' : 'Update'}
                </button>
                <button
                    onClick={handleDeleteTask}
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
      </div>
    </AuthorizeView>
  );
}