import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskEntity } from '../entities/task.entity';
import { OrganizationEntity } from '../entities/organization.entity';
import { RoleAssignmentEntity } from '../entities/role-assignment.entity';
import { RbacModule } from '../rbac/rbac.module';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TaskEntity,
      OrganizationEntity,
      RoleAssignmentEntity,
    ]),
    RbacModule,
  ],
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}
