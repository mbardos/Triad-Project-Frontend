import { Project } from "@/app/DTOs/Project";

interface ProjectSelectorProps{
    projectValue: string;
    availableProjects: Project[]
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

export default function TaskProjectSelector({projectValue, availableProjects, onChange}: ProjectSelectorProps){
    return(
        <select
            value={projectValue}
            onChange={onChange}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
            <option key="empty" value="">Select a project</option>
                {availableProjects.map((project) => (
                <option key={project.id} value={project.id}>
                {project.name}
                </option>
            ))}
        </select>
    )
}