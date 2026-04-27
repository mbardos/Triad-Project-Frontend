export interface CreateTask {
  name: string;
  description: string | null;
  projectId: number | null;
  state: string;
  createdUserName: string;
  editedUserName: string | null;
}