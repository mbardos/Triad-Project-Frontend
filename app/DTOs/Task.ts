export interface Task {
  id: number | null;
  name: string;
  description: string | null;
  projectId: number | null;
  state: string;
  createdUserName: string;
  editedUserName: string | null;
}