import { Injectable, NotFoundException } from '@nestjs/common';
import * as store from '../data/store';
import { Role } from '../common/enums/role.enum';
import { TaskStatus } from '../common/enums/task-status.enum';
import { UpdateProfileDto } from './dtos/update-profile.dto';

@Injectable()
export class UsersService {
  getAllUsers() {
    return store.users.map((user) => this.sanitize(user));
  }

  getUserById(id: string) {
    const user = store.users.find((u) => u.id === id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.sanitize(user);
  }

  getProfile(userId: string) {
    const user = store.users.find((u) => u.id === userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      ...this.sanitize(user),
      stats: this.calculateStats(userId),
    };
  }

  updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = store.users.find((u) => u.id === userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.name) user.name = dto.name;
    if (dto.bio !== undefined) user.bio = dto.bio;

    return {
      ...this.sanitize(user),
      stats: this.calculateStats(userId),
    };
  }

  getUserStats(id: string) {
    const user = store.users.find((u) => u.id === id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      user: this.sanitize(user),
      stats: this.calculateStats(id),
    };
  }

  private calculateStats(userId: string) {
    const assignedTasks = store.tasks.filter((t) => t.assignedTo === userId);

    const completedTasks = assignedTasks.filter(
      (t) => t.status === TaskStatus.ARCHIVED,
    );

    const inProgressTasks = assignedTasks.filter(
      (t) => t.status === TaskStatus.IN_PROGRESS,
    );

    const newTasks = assignedTasks.filter((t) => t.status === TaskStatus.NEW);

    
    const remainingTasks = assignedTasks.filter(
      (t) => t.status !== TaskStatus.ARCHIVED,
    );

    return {
      total: assignedTasks.length,
      completed: completedTasks.length,
      inProgress: inProgressTasks.length,
      new: newTasks.length,
      remaining: remainingTasks.length,
    };
  }

  private sanitize(user: store.User) {
    const { password, ...rest } = user;
    return rest;
  }
}
