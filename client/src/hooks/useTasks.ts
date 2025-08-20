import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import { Task, TaskForm, ApiResponse } from '../types';

// Get all tasks
export const useTasks = (filters?: {
  team?: string;
  status?: string;
  assignee?: string;
  priority?: string;
  search?: string;
}) => {
  return useQuery({
    queryKey: ['tasks', filters],
    queryFn: async (): Promise<Task[]> => {
      const params = new URLSearchParams();
      if (filters?.team) params.append('team', filters.team);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.assignee) params.append('assignee', filters.assignee);
      if (filters?.priority) params.append('priority', filters.priority);
      if (filters?.search) params.append('search', filters.search);

      const response = await api.get<ApiResponse<Task[]>>(`/tasks?${params.toString()}`);
      return response.data.data;
    },
  });
};

// Get single task
export const useTask = (taskId: string) => {
  return useQuery({
    queryKey: ['task', taskId],
    queryFn: async (): Promise<Task> => {
      const response = await api.get<ApiResponse<Task>>(`/tasks/${taskId}`);
      return response.data.data;
    },
    enabled: !!taskId,
  });
};

// Create task
export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (taskData: TaskForm): Promise<Task> => {
      const response = await api.post<ApiResponse<Task>>('/tasks', taskData);
      return response.data.data;
    },
    onSuccess: (newTask) => {
      // Invalidate and refetch tasks
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      
      // Add the new task to existing cache if possible
      queryClient.setQueryData(['task', newTask._id], newTask);
    },
  });
};

// Update task
export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, updates }: { taskId: string; updates: Partial<TaskForm> }): Promise<Task> => {
      const response = await api.put<ApiResponse<Task>>(`/tasks/${taskId}`, updates);
      return response.data.data;
    },
    onSuccess: (updatedTask) => {
      // Update the specific task in cache
      queryClient.setQueryData(['task', updatedTask._id], updatedTask);
      
      // Invalidate tasks list to trigger refetch
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};

// Delete task
export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (taskId: string): Promise<void> => {
      await api.delete(`/tasks/${taskId}`);
    },
    onSuccess: (_, taskId) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: ['task', taskId] });
      
      // Invalidate tasks list
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};

// Add comment to task
export const useAddTaskComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, content }: { taskId: string; content: string }) => {
      const response = await api.post<ApiResponse<Comment>>(`/tasks/${taskId}/comments`, { content });
      return response.data.data;
    },
    onSuccess: (_, { taskId }) => {
      // Refetch the specific task to get updated comments
      queryClient.invalidateQueries({ queryKey: ['task', taskId] });
    },
  });
};
