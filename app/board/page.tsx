'use client';

import { useEffect, useState } from 'react';
import { Project } from '../DTOs/Project';
import { Task } from '../DTOs/Task';
import { BoardColumn } from './Components/BoardColumn';
import LogoutLink from '../Components/LogoutLink'
import AuthorizeView from '../Components/AuthroizeView';

export default function BoardPage() {
  const [filterProjectName, setFilterProjectName] = useState('');
  const [availableProjects, setAvailableProjects] = useState<Project[]>([]);
  const [errorLoadingProjects, setErrorLoadingProjects] = useState<string | null>(null);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [availableTasks, setAvailableTasks] = useState<Task[]>([]);
  const [errorLoadingTasks, setErrorLoadingTasks] = useState<string | null>(null);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [errrorLoadingUserInfo, setErrorLoadingUserInfo] = useState<string | null>(null);
  const [columns, setColumns] = useState<BoardColumn[]>([]);
  const [editedByUsername, setEditedByUserName] = useState<string>("USERNOTFOUND");


  useEffect(() => {
    fetchUserInfo();
    fetchProjects(); 
  }, []);

  const setColumnsFromData = async (projects: Project[], tasks: Task[]) => {

    console.log('Setting columns from data with projects:', projects);
    console.log('Setting columns from data with tasks:', tasks);

    const columnsData: BoardColumn[] = [
      { id: 'new', title: 'New', tasks: [] },
      { id: 'ready', title: 'Ready', tasks: [] },
      { id: 'inDevelopment', title: 'In Development', tasks: [] },
      { id: 'inTesting', title: 'In Testing', tasks: [] },
      { id: 'testingFailed', title: 'Testing Failed', tasks: [] },
      { id: 'done', title: 'Done', tasks: [] },
    ];

    tasks.forEach(task => {
      console.log(task);
      const project = projects.find(p => p.id === task.projectId);
      console.log(`Processing task: ${task.name} (ID: ${task.id}) with project ID: ${task.projectId}`);
      const taskWithProjectName = {
        ...task,
        projectName: project ? project.name : 'No Project',
      };

      if (task.state === 'New') {
        columnsData[0].tasks.push(taskWithProjectName);
      } else if (task.state === 'Ready') {
        columnsData[1].tasks.push(taskWithProjectName);
      } else if (task.state === 'In Development') {
        columnsData[2].tasks.push(taskWithProjectName);
      } else if (task.state === 'In Testing') {
        columnsData[3].tasks.push(taskWithProjectName);
      } else if (task.state === 'Testing Failed') {
        columnsData[4].tasks.push(taskWithProjectName);
      } else if (task.state === 'Done') {
        columnsData[5].tasks.push(taskWithProjectName);
      }
    });

    console.log('Columns after setting from data:', columnsData);

    setColumns(columnsData);
  }

  const fetchUserInfo = async () => {
      try{
          const getEmailApiEndpoint = process.env.NEXT_PUBLIC_GET_USER_EMAIL_API_ENDPOINT;

          if (!getEmailApiEndpoint) {
            setErrorLoadingUserInfo('Get Email API endpoint not configured');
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
          setErrorLoadingUserInfo(errorMsg);
      }
    };

  const fetchProjects = async () => {
        const projectsParam: Project[] = [];
        try {
          const apiEndpoint = process.env.NEXT_PUBLIC_PROJECTS_API_ENDPOINT;
          
          if (!apiEndpoint) {
            setErrorLoadingProjects('Projects API endpoint not configured');
            setLoadingProjects(false);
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
          
          projectsParam.push(...projects);
          console.log('Projects after push:', projectsParam);
          setAvailableProjects(projects);
          setErrorLoadingProjects(null);
        } catch (err) {
          const errorMsg = err instanceof Error ? err.message : 'Failed to fetch projects';
          console.error('Error fetching projects:', errorMsg);
          setErrorLoadingProjects(errorMsg);
          setAvailableProjects([]);
        } finally {
          setLoadingProjects(false);
          fetchTasks(projectsParam);
        }
      };

  const fetchTasks = async (projects: Project[]) => {
        const tasksParam: Task[] = [];
        try {
          const apiEndpoint = process.env.NEXT_PUBLIC_TASKS_API_ENDPOINT;
          
          if (!apiEndpoint) {
            setErrorLoadingTasks('Tasks API endpoint not configured');
            setLoadingTasks(false);
            return;
          }
  
          const response = await fetch(apiEndpoint, {
            credentials: 'include'
          });
          if (!response.ok) {
            throw new Error(`Failed to fetch tasks: ${response.statusText}`);
          }
          
          const data = await response.json();
          const tasks = Array.isArray(data) ? data : data.tasks || [];
          
          tasksParam.push(...tasks);
          setAvailableTasks(tasks);
          setErrorLoadingTasks(null);
        } catch (err) {
          const errorMsg = err instanceof Error ? err.message : 'Failed to fetch projects';
          console.error('Error fetching projects:', errorMsg);
          setErrorLoadingTasks(errorMsg);
          setAvailableTasks([]);
        } finally {
          setLoadingTasks(false);
          setColumnsFromData(projects, tasksParam);
        }
      };

  const moveTask = (taskId: string, sourceColumnId: string, targetColumnId: string) => {
    const sourceColumn = columns.find(col => col.id === sourceColumnId);
    const targetColumn = columns.find(col => col.id === targetColumnId);
    const convertedTaskId = Number(taskId);

    if (!sourceColumn || !targetColumn) return;

    const task = sourceColumn.tasks.find(t => t.id === convertedTaskId);
    if (!task) return;

    const updatedColumns = columns.map(col => {
      if (col.id === sourceColumnId) {
        return {
          ...col,
          tasks: col.tasks.filter(t => t.id !== convertedTaskId),
        };
      }
      if (col.id === targetColumnId) {
        return {
          ...col,
          tasks: [...col.tasks, task],
        };
      }
      return col;
    });

    try {
      const apiEndpoint = process.env.NEXT_PUBLIC_UPDATE_TASK_API_ENDPOINT;
      if (!apiEndpoint) {
        console.error('Update Task API endpoint not configured');
        return;
      }

      fetch(apiEndpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          id: task.id,
          name: task.name,
          description: task.description,
          projectId: task.projectId,
          state: targetColumn.title,
          createdUserName: task.createdUserName,
          editedUserName: editedByUsername, // Placeholder, replace with actual user ID
        }),
      }).then(response => {
        if (!response.ok) {
          throw new Error(`Failed to update task: ${response.statusText}`);
        }
      }).catch(err => {
        console.error('Error updating task:', err instanceof Error ? err.message : err);
      });
    } catch (err) {
        console.error('Error initiating task update:', err instanceof Error ? err.message : err);
    } finally {
        setColumns(updatedColumns);
    }
  };

  const getProjectNameById = (projectId: number | null) => {
    const project = availableProjects.find(p => p.id === projectId);
    return project ? project.name : 'No Project';
  }

  return (
    <AuthorizeView>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div className="text-red-600">
              <LogoutLink>← Logout</LogoutLink>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Project Board</h1>
            
            <a
              href="/create"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              + Create
            </a>
          </div>

          <div className="mb-1">
            <a
              href="/projects"
              className="text-indigo-600 hover:text-indigo-800 hover:underline font-semibold text-sm mb-4 inline-block"
            >
              View All Projects
            </a>
          </div>

          <div className="mb-6">
            <label htmlFor="projectFilter" className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Project:
            </label>
            <select
              id="projectFilter"
              value={filterProjectName}
              onChange={(e) => setFilterProjectName(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Projects</option>
              {Array.from(new Set(columns.flatMap(col => col.tasks.map(task => getProjectNameById(task.projectId))))).map((projectName) => (
                <option key={projectName} value={projectName}>
                  {projectName}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {columns.map(column => (
              <div
                key={column.id}
                className="bg-white rounded-lg shadow-md p-4 min-h-96 flex flex-col"
              >
                <h2 className="text-lg font-semibold mb-4 text-gray-800">{column.title}</h2>
                <div className="space-y-3 flex-1 overflow-y-auto">
                  {column.tasks.filter(task => !filterProjectName || getProjectNameById(task.projectId) === filterProjectName).length === 0 ? (
                    <p className="text-gray-400 text-sm text-center py-8">No tasks</p>
                  ) : (
                    column.tasks
                      .filter(task => !filterProjectName || getProjectNameById(task.projectId) === filterProjectName)
                      .map(task => (
                      <div
                        key={task.id}
                        className="bg-blue-50 border border-blue-200 rounded-md p-3 cursor-move hover:shadow-md transition-shadow"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer?.setData('taskId', String(task.id));
                          e.dataTransfer?.setData('sourceColumnId', column.id);
                        }}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 text-sm">{task.name}</p>
                            {task.description && (
                              <p className="text-gray-600 text-xs mt-1">{task.description}</p>
                            )}
                          </div>
                          <a
                            href={`/editTask/${task.id}`}
                            className="text-indigo-600 hover:text-indigo-800 hover:underline text-xs font-semibold whitespace-nowrap flex-shrink-0"
                          >
                            Edit
                          </a>
                        </div>
                        <p className="text-xs text-indigo-600 font-semibold mt-2">{getProjectNameById(task.projectId)}</p>
                      </div>
                    ))
                  )}
                </div>

                <div
                  className="mt-4 p-3 border-2 border-dashed border-gray-300 rounded-md text-center text-gray-500 text-sm hover:border-gray-400 transition-colors"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const taskId = e.dataTransfer?.getData('taskId');
                    const sourceColumnId = e.dataTransfer?.getData('sourceColumnId');
                    if (taskId && sourceColumnId) {
                      moveTask(taskId, sourceColumnId, column.id);
                    }
                  }}
                >
                  Drop tasks here
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AuthorizeView>
  );
}