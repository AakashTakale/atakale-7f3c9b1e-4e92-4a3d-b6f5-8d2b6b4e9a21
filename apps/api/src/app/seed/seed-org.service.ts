import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { OrganizationEntity } from '../entities/organization.entity';
import { RoleAssignmentEntity } from '../entities/role-assignment.entity';

@Injectable()
export class SeedOrgService {
  constructor(
    @InjectRepository(OrganizationEntity)
    private orgRepo: Repository<OrganizationEntity>,
    @InjectRepository(RoleAssignmentEntity)
    private roleRepo: Repository<RoleAssignmentEntity>,
  ) {}

  async seedOwner(userId: string) {
    let org = await this.orgRepo.findOne({ where: { name: 'Demo Org' } });

    if (!org) {
      org = await this.orgRepo.save(
        this.orgRepo.create({ name: 'Demo Org', parentOrgId: null }),
      );
    }

    const existing = await this.roleRepo.findOne({
      where: { userId, orgId: org.id },
    });

    if (!existing) {
      await this.roleRepo.save(
        this.roleRepo.create({
          userId,
          orgId: org.id,
          role: 'Owner',
        }),
      );
    }

    return { orgId: org.id, role: 'Owner' };
  }
}
