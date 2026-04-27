import { useRouter } from "next/navigation";

export default function ProjectsPageLink() {
    const router = useRouter();

    return (
        <div className="p-6">
            <button
            onClick={() => router.push('/projects')}
            className="mb-6 text-indigo-600 hover:text-indigo-800 hover:underline font-semibold text-sm"
            >
            ← Back to Projects Page
            </button>
        </div>
    )
}