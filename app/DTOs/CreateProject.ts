export interface CreateProject {
  name: string;
  description: string;
  createdUserId: string;
  editedUserId: string | null;
}