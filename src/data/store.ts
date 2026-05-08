import { Role } from '../common/enums/role.enum';
import { TaskStatus } from '../common/enums/task-status.enum';
import * as bcrypt from 'bcrypt';
const DEFAULT_PASSWORD = bcrypt.hashSync('123456', 10);

export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  bio: string;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  progress: number;
  status: TaskStatus;
  assignedTo: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TaskHistory = {
  id: string;
  taskId: string;
  changedBy: string;
  field: string;
  oldValue: string;
  newValue: string;
  changedAt: string;
};

export const users: User[] = [
  {
    id: '1',
    name: 'Hasan Admin',
    email: 'admin@gmail.com',
    password: DEFAULT_PASSWORD,
    role: Role.ADMIN,
    bio: 'System administrator responsible for managing users and tasks',
  },
  {
    id: '2',
    name: 'Natheer Ayyan',
    email: 'natheer@gmail.com',
    password: DEFAULT_PASSWORD,
    role: Role.USER,
    bio: 'Backend developer working on task APIs',
  },
  {
    id: '3',
    name: 'Mohammed Maarawi',
    email: 'mohammed@gmail.com',
    password: DEFAULT_PASSWORD,
    role: Role.USER,
    bio: 'Backend developer responsible for authentication system',
  },
  {
    id: '4',
    name: 'Ameen Abed',
    email: 'ameen@gmail.com',
    password: DEFAULT_PASSWORD,
    role: Role.USER,
    bio: 'Frontend developer working on UI dashboards',
  },
];

export const tasks: Task[] = [
  {
    id: '1',
    title: 'Design Database Schema',
    description: 'Create ERD and define relationships between entities',
    startDate: '2026-04-01',
    endDate: '2026-05-10',
    progress: 0,
    status: TaskStatus.NEW,
    assignedTo: '2',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Build Authentication System',
    description: 'Implement JWT and session-based authentication',
    startDate: '2026-04-02',
    endDate: '2026-05-12',
    progress: 60,
    status: TaskStatus.IN_PROGRESS,
    assignedTo: '3',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Develop Task API',
    description: 'Build full CRUD endpoints for task management',
    startDate: '2026-01-01',
    endDate: '2026-01-15',
    progress: 100,
    status: TaskStatus.ARCHIVED,
    assignedTo: '2',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '4',
    title: 'Implement Role-Based Access Control',
    description: 'Add Guards and Roles system for authorization',
    startDate: '2026-05-01',
    endDate: '2026-05-20',
    progress: 30,
    status: TaskStatus.IN_PROGRESS,
    assignedTo: '3',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '5',
    title: 'Write Unit Tests',
    description: 'Cover services and controllers with unit tests',
    startDate: '2026-05-05',
    endDate: '2026-06-05',
    progress: 10,
    status: TaskStatus.IN_PROGRESS,
    assignedTo: '2',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '6',
    title: 'Setup CI/CD Pipeline',
    description: 'Configure GitHub Actions for automated deployment',
    startDate: '2026-05-01',
    endDate: '2026-05-15',
    progress: 0,
    status: TaskStatus.NEW,
    assignedTo: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '7',
    title: 'Write API Documentation',
    description: 'Document all endpoints using Swagger',
    startDate: '2026-05-05',
    endDate: '2026-06-20',
    progress: 0,
    status: TaskStatus.NEW,
    assignedTo: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const taskHistory: TaskHistory[] = [
  {
    id: '1',
    taskId: '2',
    changedBy: '3',
    field: 'progress',
    oldValue: '40',
    newValue: '60',
    changedAt: new Date().toISOString(),
  },
  {
    id: '2',
    taskId: '4',
    changedBy: '3',
    field: 'progress',
    oldValue: '10',
    newValue: '30',
    changedAt: new Date().toISOString(),
  },
  {
    id: '3',
    taskId: '5',
    changedBy: '2',
    field: 'status',
    oldValue: 'NEW',
    newValue: 'IN_PROGRESS',
    changedAt: new Date().toISOString(),
  },
];
export const config = {
  deadlineThreshold: 80,
};
export const sessions = new Map<string, string>([]);
