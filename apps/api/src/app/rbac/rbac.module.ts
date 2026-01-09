import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationEntity } from '../entities/organization.entity';
import { RoleAssignmentEntity } from '../entities/role-assignment.entity';
import { AccessService } from './access.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([OrganizationEntity, RoleAssignmentEntity]),
  ],
  providers: [AccessService],
  exports: [AccessService],
})
export class RbacModule {}
