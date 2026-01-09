import { http } from './http';

export type TaskStatus = 'Todo' | 'InProgress' | 'Done';

export type Task = {
  id: string;
  orgId: string;
  title: string;
  description: string | null;
  category: string | null;
  status: TaskStatus;
  order: number;
  createdByUserId: string;
};

export async function listTasks() {
  const res = await http.get<Task[]>('/tasks');
  return res.data;
}

export async function createTask(payload: {
  orgId: string;
  title: string;
  description: string | null;
  category: string | null;
  status: TaskStatus;
  order: number;
}) {
  await http.post('/tasks', payload);
}

export async function updateTask(
  id: string,
  payload: {
    title: string;
    description: string | null;
    category: string | null;
    status: TaskStatus;
    order: number;
  },
) {
  await http.put(`/tasks/${id}`, payload);
}

export async function deleteTask(id: string) {
  await http.delete(`/tasks/${id}`);
}
