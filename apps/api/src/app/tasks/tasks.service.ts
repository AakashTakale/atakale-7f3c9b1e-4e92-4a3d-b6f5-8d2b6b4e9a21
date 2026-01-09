import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { TaskEntity, TaskStatus } from '../entities/task.entity';
import { AccessService } from '../rbac/access.service';

type CreateTaskDto = {
  orgId: string;
  title: string;
  description?: string | null;
  category?: string | null;
  status?: TaskStatus;
  order?: number;
};

type UpdateTaskDto = Partial<Omit<CreateTaskDto, 'orgId'>>;

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(TaskEntity) private tasksRepo: Repository<TaskEntity>,
    private access: AccessService,
  ) {}

  async list(userId: string, orgId?: string) {
    const accessibleOrgIds = await this.access.getAccessibleOrgIds(userId);

    const scopedOrgIds = orgId ? [orgId] : accessibleOrgIds;

    // If orgId passed, ensure user can at least read it
    if (orgId) {
      const canRead = await this.access.hasPermission(
        userId,
        orgId,
        'TASK_READ',
      );
      if (!canRead) throw new ForbiddenException('Not allowed');
    }

    if (scopedOrgIds.length === 0) return [];

    return this.tasksRepo.find({
      where: { orgId: In(scopedOrgIds) },
      order: { status: 'ASC', order: 'ASC' },
    });
  }

  async create(userId: string, dto: CreateTaskDto) {
    const ok = await this.access.hasPermission(
      userId,
      dto.orgId,
      'TASK_CREATE',
    );
    if (!ok) throw new ForbiddenException('Not allowed');

    const task = this.tasksRepo.create({
      orgId: dto.orgId,
      title: dto.title,
      description: dto.description ?? null,
      category: dto.category ?? null,
      status: dto.status ?? 'Todo',
      order: dto.order ?? 0,
      createdByUserId: userId,
    });

    return this.tasksRepo.save(task);
  }

  async update(userId: string, id: string, dto: UpdateTaskDto) {
    const task = await this.tasksRepo.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    const ok = await this.access.hasPermission(
      userId,
      task.orgId,
      'TASK_UPDATE',
    );
    if (!ok) throw new ForbiddenException('Not allowed');

    Object.assign(task, {
      title: dto.title ?? task.title,
      description: dto.description ?? task.description,
      category: dto.category ?? task.category,
      status: dto.status ?? task.status,
      order: dto.order ?? task.order,
    });

    return this.tasksRepo.save(task);
  }

  async remove(userId: string, id: string) {
    const task = await this.tasksRepo.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    const ok = await this.access.hasPermission(
      userId,
      task.orgId,
      'TASK_DELETE',
    );
    if (!ok) throw new ForbiddenException('Not allowed');

    await this.tasksRepo.delete({ id });
    return { ok: true };
  }
}
