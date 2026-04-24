export interface Task {
  id: number | null;
  name: string;
  description: string | null;
  projectId: number | null;
  state: string;
  createdUserId: string;
  editedUserId: string | null;
}