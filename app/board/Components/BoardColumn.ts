import { Task } from '../../DTOs/Task';

export interface BoardColumn {
  id: string;
  title: string;
  tasks: Task[];
}