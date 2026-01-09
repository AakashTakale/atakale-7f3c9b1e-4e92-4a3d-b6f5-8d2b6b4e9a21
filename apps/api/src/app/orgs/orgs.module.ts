import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationEntity } from '../entities/organization.entity';
import { RbacModule } from '../rbac/rbac.module';
import { OrgsController } from './orgs.controller';

@Module({
  imports: [TypeOrmModule.forFeature([OrganizationEntity]), RbacModule],
  controllers: [OrgsController],
})
export class OrgsModule {}
