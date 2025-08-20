import { useState } from 'react';
import { Task, TaskForm as TaskFormType } from '../types';
import { useCreateTask, useUpdateTask } from '../hooks/useTasks';
import TaskList from '../components/TaskList';
import TaskForm from '../components/TaskForm';

export default function Tasks() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const createTask = useCreateTask();
  const updateTask = useUpdateTask();

  const handleCreateTask = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingTask(null);
  };

  const handleSubmitTask = async (data: TaskFormType) => {
    try {
      if (editingTask) {
        // Update existing task
        await updateTask.mutateAsync({
          taskId: editingTask._id,
          updates: data,
        });
      } else {
        // Create new task
        await createTask.mutateAsync(data);
      }
      handleCloseForm();
    } catch (error) {
      console.error('Failed to save task:', error);
      // Error handling is done by the mutation hooks
    }
  };

  const isLoading = createTask.isPending || updateTask.isPending;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header - Simple for now */}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">
                Task Management
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">Welcome back!</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {isFormOpen ? (
            <TaskForm
              task={editingTask || undefined}
              onSubmit={handleSubmitTask}
              onCancel={handleCloseForm}
              isLoading={isLoading}
            />
          ) : (
            <TaskList
              onCreateTask={handleCreateTask}
              onEditTask={handleEditTask}
            />
          )}
        </div>
      </main>
    </div>
  );
}
