import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { v6 as uuid } from 'uuid';
import * as store from '../data/store';
import { Task, TaskHistory } from '../data/store';
import { TaskStatus } from '../common/enums/task-status.enum';
import { Role } from '../common/enums/role.enum';
import { CreateTaskDto } from './dtos/create-task.dto';
import { UpdateTaskDto } from './dtos/update-task.dto';
import { AssignTaskDto } from './dtos/assign-task.dto';
import { UpdateProgressDto } from './dtos/update-progress.dto';
import { UpdateThresholdDto } from './dtos/update-threshold.dto';

@Injectable()
export class TasksService {
  createTask(dto: CreateTaskDto) {

    
    if (new Date(dto.endDate) <= new Date(dto.startDate)) {
      throw new BadRequestException('End date cannot be before start date');
    }

    const newTask: Task = {
      id: uuid(),
      title: dto.title,
      description: dto.description,
      startDate: dto.startDate,
      endDate: dto.endDate,
      progress: 0,
      status: TaskStatus.NEW,
      assignedTo: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    store.tasks.push(newTask);
    return newTask;
  }

  getTasks(userId: string, role: Role) {
    if (role === Role.ADMIN) {
      return store.tasks.map((task) => ({
        ...task,
        isNearDeadline: this.checkNearDeadline(task),
      }));
    }

    return store.tasks
      .filter(
        (task) =>
          task.assignedTo === userId && task.status !== TaskStatus.ARCHIVED,
      )
      .map((task) => ({
        ...task,
        isNearDeadline: this.checkNearDeadline(task),
      }));
  }

  getTaskById(taskId: string, userId: string, role: Role) {
    const task = store.tasks.find((t) => t.id === taskId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (role === Role.USER && task.assignedTo !== userId) {
      throw new ForbiddenException('You are not the owner of this task');
    }

    return {
      ...task,
      isNearDeadline: this.checkNearDeadline(task),
      timeElapsedPercent: this.getTimeElapsedPercent(task),
      daysRemaining: this.getDaysRemaining(task),
    };
  }

  updateTask(taskId: string, dto: UpdateTaskDto) {
    const task = store.tasks.find((t) => t.id === taskId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.assignedTo !== null) {
      throw new BadRequestException(
        'Cannot update a task that is assigned to a user',
      );
    }

    if (dto.startDate && dto.endDate) {
      if (new Date(dto.endDate) < new Date(dto.startDate)) {
        throw new BadRequestException('End date must be after start date');
      }
    }

    if (dto.title) task.title = dto.title;
    if (dto.description) task.description = dto.description;
    if (dto.startDate) task.startDate = dto.startDate;
    if (dto.endDate) task.endDate = dto.endDate;
    task.updatedAt = new Date().toISOString();

    return task;
  }

  deleteTask(taskId: string) {
    const index = store.tasks.findIndex((t) => t.id === taskId);

    if (index === -1) {
      throw new NotFoundException('Task not found');
    }

    if (store.tasks[index].assignedTo !== null) {
      throw new BadRequestException(
        'Cannot delete a task that is assigned to a user',
      );
    }

    store.tasks.splice(index, 1);
    return { message: 'Task deleted successfully' };
  }

  assignTask(taskId: string, dto: AssignTaskDto) {
    const task = store.tasks.find((t) => t.id === taskId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.assignedTo !== null) {
      const currentUser = store.users.find((u) => u.id === task.assignedTo);
      throw new BadRequestException(
        `This task is already assigned to ${currentUser?.name}`,
      );
    }

    const userToAssign = store.users.find((u) => u.id === dto.userId);

    if (!userToAssign) {
      throw new NotFoundException('User not found');
    }

    if (userToAssign.role === Role.ADMIN) {
      throw new BadRequestException('Cannot assign task to Admin');
    }

    task.assignedTo = dto.userId;
    task.updatedAt = new Date().toISOString();

    return {
      message: `Task assigned to ${userToAssign.name} successfully`,
      task,
    };
  }

  updateProgress(
    taskId: string,
    dto: UpdateProgressDto,
    userId: string,
    role: Role,
  ) {
    const task = store.tasks.find((t) => t.id === taskId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (role === Role.USER && task.assignedTo !== userId) {
      throw new ForbiddenException('You are not the owner of this task');
    }

    if (task.assignedTo === null) {
      throw new BadRequestException(
        'Cannot update progress of an unassigned task',
      );
    }

    const oldProgress = task.progress;
    const oldStatus = task.status;

    task.progress = dto.progress;
    task.status = this.calculateStatus(dto.progress);
    task.updatedAt = new Date().toISOString();

    this.saveHistory(
      taskId,
      userId,
      'progress',
      String(oldProgress),
      String(dto.progress),
    );

    if (oldStatus !== task.status) {
      this.saveHistory(taskId, userId, 'status', oldStatus, task.status);
    }

    return {
      ...task,
      message: dto.progress === 100 ? 'Task completed!' : undefined,
    };
  }

  getNearDeadlineTasks(userId: string, role: Role) {
    const relevantTasks =
      role === Role.ADMIN
        ? store.tasks
        : store.tasks.filter((t) => t.assignedTo === userId);

    return relevantTasks
      .filter(
        (task) =>
          task.status !== TaskStatus.ARCHIVED && this.checkNearDeadline(task),
      )
      .map((task) => ({
        ...task,
        timeElapsedPercent: this.getTimeElapsedPercent(task),
        daysRemaining: this.getDaysRemaining(task),
      }));
  }

  getTaskHistory(taskId: string, userId: string, role: Role) {
    const task = store.tasks.find((t) => t.id === taskId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (role === Role.USER && task.assignedTo !== userId) {
      throw new ForbiddenException('You are not the owner of this task');
    }

    const history = store.taskHistory.filter((h) => h.taskId === taskId);

    return {
      taskId,
      taskTitle: task.title,
      history: history.map((h) => ({
        ...h,
        changedByName:
          store.users.find((u) => u.id === h.changedBy)?.name ?? 'Unknown',
      })),
    };
  }

  updateDeadlineThreshold(dto: UpdateThresholdDto) {
    store.config.deadlineThreshold = dto.threshold;
    return {
      message: `Deadline threshold updated to ${dto.threshold}%`,
      threshold: store.config.deadlineThreshold,
    };
  }

  getDeadlineThreshold() {
    return {
      threshold: store.config.deadlineThreshold,
    };
  }

  private calculateStatus(progress: number): TaskStatus {
    if (progress === 100) return TaskStatus.ARCHIVED;
    if (progress > 0) return TaskStatus.IN_PROGRESS;
    return TaskStatus.NEW;
  }

  // private checkNearDeadline(task: Task): boolean {
  //   const start = new Date(task.startDate).getTime();
  //   const end = new Date(task.endDate).getTime();
  //   const now = Date.now();
  //   const total = end - start;
  //   const passed = now - start;

  //   if (total <= 0) return false;

  //   return (passed / total) * 100 >= store.config.deadlineThreshold;
  // }
  private checkNearDeadline(task: Task): boolean {
    const start = new Date(task.startDate).getTime();
    const end = new Date(task.endDate).getTime();
    const now = Date.now();
    const total = end - start;
    const passed = now - start;

    console.log({
      task: task.title,
      total,
      passed,
      percent: (passed / total) * 100,
      threshold: store.config?.deadlineThreshold,
      result: (passed / total) * 100 >= store.config?.deadlineThreshold,
    });

    if (total <= 0) return false;

    return (passed / total) * 100 >= store.config?.deadlineThreshold;
  }
  private getTimeElapsedPercent(task: Task): number {
    if (task.status === TaskStatus.ARCHIVED) return 100;

    const start = new Date(task.startDate).getTime();
    const end = new Date(task.endDate).getTime();
    const now = Date.now();
    const total = end - start;
    const passed = now - start;

    if (total <= 0) return 100;

    return Math.min(Math.round((passed / total) * 100), 100);
  }

  private getDaysRemaining(task: Task): number {
    if (task.status === TaskStatus.ARCHIVED) return 0;

    const end = new Date(task.endDate).getTime();
    const now = Date.now();
    const diff = end - now;

    return Math.max(Math.ceil(diff / (1000 * 60 * 60 * 24)), 0);
  }
  private saveHistory(
    taskId: string,
    userId: string,
    field: string,
    oldValue: string,
    newValue: string,
  ) {
    const record: TaskHistory = {
      id: uuid(),
      taskId,
      changedBy: userId,
      field,
      oldValue,
      newValue,
      changedAt: new Date().toISOString(),
    };
    store.taskHistory.push(record);
  }
}
