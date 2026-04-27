export interface CreateProject {
  name: string;
  description: string;
  createdUserName: string;
  editedUserName: string | null;
}