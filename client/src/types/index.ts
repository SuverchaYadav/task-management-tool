export interface User {
  _id: string;
  id: string;
  name: string;
  email: string;
  avatar?: string;
  teams: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  _id: string;
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'inprogress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignee?: User;
  reporter: User;
  team?: Team;
  dueDate?: string;
  tags: string[];
  comments: Comment[];
  attachments: Attachment[];
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Team {
  _id: string;
  id: string;
  name: string;
  description?: string;
  owner: User;
  members: TeamMember[];
  inviteCode: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  user: User;
  role: 'admin' | 'member';
  joinedAt: string;
}

export interface Comment {
  _id: string;
  author: User;
  content: string;
  createdAt: string;
}

export interface Attachment {
  _id: string;
  name: string;
  url: string;
  size: number;
  uploadedBy: User;
  uploadedAt: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  count?: number;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface TaskForm {
  title: string;
  description?: string;
  priority: Task['priority'];
  assignee?: string;
  team?: string;
  dueDate?: string;
  tags: string[];
}
