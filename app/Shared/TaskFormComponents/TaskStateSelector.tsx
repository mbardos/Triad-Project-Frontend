import { Project } from "@/app/DTOs/Project";

interface StateSelectorProps{
    stateValue: string;
    availableStates: {value: string, label: string}[]
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

export default function TaskStateSelector({stateValue, availableStates, onChange}: StateSelectorProps){
    return(
        <div style={{ fontSize: '18px', marginTop: '15px' }}>
            <p className="text-sm text-gray-700">
                Task State:
            </p>
            <select
                value={stateValue}
                onChange={onChange}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
                <option key="empty" value="">Select a state</option>
                {availableStates.map((state) => (
                <option key={state.value} value={state.value}>
                    {state.label}
                </option>
                ))}
            </select>
        </div>
    )
}