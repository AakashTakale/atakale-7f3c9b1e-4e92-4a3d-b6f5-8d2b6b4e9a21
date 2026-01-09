import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';

import { AuthModule } from './auth/auth.module';
import { RbacModule } from './rbac/rbac.module';
import { TasksModule } from './tasks/tasks.module';
import { OrgsModule } from './orgs/orgs.module';

import { SeedController } from './seed/seed.controller';
import { SeedService } from './seed/seed.service';
import { SeedOrgService } from './seed/seed-org.service';

import { UserEntity } from './entities/user.entity';
import { OrganizationEntity } from './entities/organization.entity';
import { RoleAssignmentEntity } from './entities/role-assignment.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: 'apps/api/.env' }),
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: 'sqlite',
        database: process.env.DB_PATH || 'apps/api/data/dev.sqlite',
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
    // only ENTITIES here
    TypeOrmModule.forFeature([
      UserEntity,
      OrganizationEntity,
      RoleAssignmentEntity,
    ]),

    // Nest modules go here
    AuthModule,
    RbacModule,
    TasksModule,
    OrgsModule,
  ],
  controllers: [SeedController],
  providers: [SeedService, SeedOrgService],
})
export class AppModule {}
