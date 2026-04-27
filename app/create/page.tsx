'use client';

import { useState, useEffect } from 'react';
import { text } from 'stream/consumers';
import { Project } from '@/app/DTOs/Project';
import { CreateTask } from '../DTOs/CreateTask';
import { CreateProject } from '../DTOs/CreateProject';
import { useRouter } from 'next/navigation';
import AuthorizeView from '@/app/Components/AuthroizeView';

export default function CreatePage() {
  const router = useRouter();
  const [selectedItemOption, setSelectedItemOption] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedStateOption, setSelectedStateOption] = useState('');
  const [availableProjects, setAvailableProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [taskError, setTaskError] = useState<string | null>(null);
  const [projectError, setProjectError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdByUserName, setCreatedByUserName] = useState<string>("USERNOTFOUND");

  useEffect(() => {
    fetchUserInfo();
    fetchProjects();
  }, []);

  const itemOption = [
    { value: 'option1', label: 'Project' },
    { value: 'option2', label: 'Task' }
  ];

  const stateOption = [
    {value: 'state1', label: 'New'},
    {value: 'state2', label: 'Ready'},
    {value: 'state3', label: 'In Development'},
    {value: 'state4', label: 'In Testing'},
    {value: 'state5', label: 'Testing Failed'},
  ]

  const fetchProjects = async () => {
      try {
        const apiEndpoint = process.env.NEXT_PUBLIC_PROJECTS_API_ENDPOINT;
        
        if (!apiEndpoint) {
          setError('Projects API endpoint not configured');
          setLoading(false);
          return;
        }

        const response = await fetch(apiEndpoint);
        if (!response.ok) {
          throw new Error(`Failed to fetch projects: ${response.statusText}`);
        }
        
        const data = await response.json();
        const projects = Array.isArray(data) ? data : data.projects || [];
        
        // Debug logging
        console.log('API Response:', data);
        console.log('Parsed Projects:', projects);
        console.log('Number of projects:', projects.length);
        console.log('Full project details:', projects.map((p: any, idx: number) => ({
          index: idx,
          id: p.id,
          name: p.name,
          allKeys: Object.keys(p)
        })));
        console.log('Project IDs:', projects.map((p: Project) => p.id));
        
        setAvailableProjects(projects);
        setError(null);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to fetch projects';
        console.error('Error fetching projects:', errorMsg);
        setError(errorMsg);
        setAvailableProjects([]);
      } finally {
        setLoading(false);
      }
    };

    const fetchUserInfo = async () => {
      try{
          const getEmailApiEndpoint = process.env.NEXT_PUBLIC_GET_USER_EMAIL_API_ENDPOINT;

          if (!getEmailApiEndpoint) {
            setError('Get Email API endpoint not configured');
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

          console.log('Email Data: ', emailData);

          setCreatedByUserName(emailData.email || "USERNOTFOUND");

      } catch(err) {
          const errorMsg = err instanceof Error ? err.message : 'Failed to fetch user info';
          console.error('Error fetching user info:', errorMsg);
          setError(errorMsg);
      }
    };

  const handleSelectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedItemOption(event.target.value)
    
    if (event.target.value === 'option2') {
      fetchProjects();
    }
  };

  const handleTitleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(event.target.value);
  };
  
  const handleDescriptionChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDescription(event.target.value);
  };

  const handleProjectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    setSelectedProject(value);
  };

  const handleStateChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedStateOption(event.target.value);
  };

  const handleCreateTask = async () => {
    // Validate required fields
    if (!title.trim()) {
      setTaskError('Task name is required');
      return;
    }

    if (!selectedStateOption) {
      setTaskError('Task state is required');
      return;
    }

    setTaskError(null);
    setIsSubmitting(true);

    try {
      const taskData: CreateTask = {
        name: title,
        projectId: Number(selectedProject),
        description: description,
        state: selectedStateOption ? stateOption.find(s => s.value === selectedStateOption)?.label || '' : '',
        createdUserName: createdByUserName, // Placeholder, replace with actual user ID
        editedUserName: null, // Placeholder, replace with actual user ID
      };

      const apiEndpoint = process.env.NEXT_PUBLIC_CREATE_TASK_API_ENDPOINT;

      if (!apiEndpoint) {
        setTaskError('Task creation API endpoint not configured');
        setIsSubmitting(false);
        return;
      }

      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData),
      });

      if (!response.ok) {
        throw new Error(`Failed to create task: ${response.statusText}`);
      }

      // Clear form on success
      setTitle('');
      setDescription('');
      setSelectedProject('');
      setSelectedStateOption('');
      alert('Task created successfully!');
    } catch (err) {
      setTaskError(err instanceof Error ? err.message : 'Failed to create task');
    } finally {
      router.push('/board/'); // Redirect to the board page after creation
    }
  };

  const handleCreateProject = async () => {
    // Validate required fields
    if (!title.trim()) {
      setProjectError('Project name is required');
      return;
    }

    setProjectError(null);
    setIsSubmitting(true);

    try {
      const taskData: CreateProject = {
        name: title,
        description: description,
        createdUserName: createdByUserName, // Placeholder, replace with actual user ID
        editedUserName: null, // Placeholder, replace with actual user ID
      };

      const apiEndpoint = process.env.NEXT_PUBLIC_CREATE_PROJECT_API_ENDPOINT;

      if (!apiEndpoint) {
        setProjectError('Project creation API endpoint not configured');
        setIsSubmitting(false);
        return;
      }

      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData),
      });

      if (!response.ok) {
        throw new Error(`Failed to create project: ${response.statusText}`);
      }

      // Clear form on success
      setTitle('');
      setDescription('');
      setSelectedProject('');
      setSelectedStateOption('');
      alert('Project created successfully!');
    } catch (err) {
      setProjectError(err instanceof Error ? err.message : 'Failed to create project');
    } finally {
      router.push('/board/'); // Redirect to the board page after creation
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
              <h1 className="text-2xl font-bold mb-6 text-center">Create Project/Task</h1>
              <div className="mb-4">
                <label htmlFor="dropdown" className="block text-sm font-medium text-gray-700 mb-2">
                  Choose an option:
                </label>
                <select
                  id="dropdown"
                  value={selectedItemOption}
                  onChange={handleSelectChange}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option key="empty" value="">Select an option</option>
                  {itemOption.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              {selectedItemOption && itemOption.find(opt => opt.value === selectedItemOption)?.label === 'Project' && (
                <div>
                  <p className="text-sm text-gray-600">
                    You selected: <span className="font-semibold">{itemOption.find(opt => opt.value === selectedItemOption)?.label}</span>
                  </p>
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
              )}
              {selectedItemOption && itemOption.find(opt => opt.value === selectedItemOption)?.label === 'Task' && (
                <div>
                  <p className="text-sm text-gray-600">
                    You have now selected: <span className="font-semibold">{itemOption.find(opt => opt.value === selectedItemOption)?.label}</span>
                  </p>
                  <div style={{ fontSize: '18px', marginTop: '15px' }}>
                    <p className="text-sm text-gray-700">
                      Select Project:
                    </p>
                    {loading ? (
                      <p className="text-sm text-gray-500">Loading projects...</p>
                    ) : error ? (
                      <p className="text-sm text-red-600">Error: {error}</p>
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
              )}

              {selectedItemOption && itemOption.find(opt => opt.value === selectedItemOption)?.label === 'Task' && (
                <div>
                  {taskError && (
                    <p className="text-sm text-red-600 mb-4 p-2 bg-red-50 rounded">
                      {taskError}
                    </p>
                  )}
                  <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
                    <button
                      onClick={handleCreateTask}
                      disabled={!title.trim() || !selectedStateOption || isSubmitting}
                      className={`flex h-12 w-full items-center justify-center rounded-full border border-solid px-5 transition-colors ${
                        !title.trim() || !selectedStateOption || isSubmitting
                          ? 'border-gray-300 bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'border-black/[.08] hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a]'
                      } md:w-[158px]`}
                    >
                      {isSubmitting ? 'Creating...' : 'Create'}
                    </button>
                  </div>
                </div>
              )}

              {selectedItemOption && itemOption.find(opt => opt.value === selectedItemOption)?.label === 'Project' && (
                <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
                  <div>
                    {projectError && (
                    <p className="text-sm text-red-600 mb-4 p-2 bg-red-50 rounded">
                      {projectError}
                    </p>
                  )}
                  <button
                      onClick={handleCreateProject}
                      disabled={!title.trim() || isSubmitting}
                      className={`flex h-12 w-full items-center justify-center rounded-full border border-solid px-5 transition-colors ${
                        !title.trim() || isSubmitting
                          ? 'border-gray-300 bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'border-black/[.08] hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a]'
                      } md:w-[158px]`}
                    >
                      {isSubmitting ? 'Creating...' : 'Create'}
                    </button>
                </div>
              </div>
              )}
            </div>
        </div>
      </div>
    </AuthorizeView>
  );
}