import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { CreateTaskDto } from './dtos/create-task.dto';
import { UpdateTaskDto } from './dtos/update-task.dto';
import { AssignTaskDto } from './dtos/assign-task.dto';
import { UpdateProgressDto } from './dtos/update-progress.dto';
import { UpdateThresholdDto } from './dtos/update-threshold.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from '../common/decorators/current-user.decorator';
@Controller('tasks')
@UseGuards(AuthGuard, RolesGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @Roles(Role.ADMIN)
  createTask(@Body() dto: CreateTaskDto) {
    return this.tasksService.createTask(dto);
  }

@Get()
getTasks(@CurrentUser() user: JwtPayload) {
  return this.tasksService.getTasks(user.sub, user.role);
}

  @Get('threshold')
  getThreshold() {
    return this.tasksService.getDeadlineThreshold();
  }

  @Patch('threshold')
  @Roles(Role.ADMIN)
  updateThreshold(@Body() dto: UpdateThresholdDto) {
    return this.tasksService.updateDeadlineThreshold(dto);
  }

  @Get('near-deadline')
  getNearDeadline(@CurrentUser() user: JwtPayload) {
    return this.tasksService.getNearDeadlineTasks(user.sub, user.role);
  }

  @Get(':id')
  getTaskById(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.tasksService.getTaskById(id, user.sub, user.role);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  updateTask(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
    return this.tasksService.updateTask(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  deleteTask(@Param('id') id: string) {
    return this.tasksService.deleteTask(id);
  }

  @Post(':id/assign')
  @Roles(Role.ADMIN)
  assignTask(@Param('id') id: string, @Body() dto: AssignTaskDto) {
    return this.tasksService.assignTask(id, dto);
  }

  @Patch(':id/progress')
  updateProgress(
    @Param('id') id: string,
    @Body() dto: UpdateProgressDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.tasksService.updateProgress(
      id,
      dto,
      user.sub,
      user.role,
    );
  }

  @Get(':id/history')
  getHistory(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.tasksService.getTaskHistory(id, user.sub, user.role);
  }
}
