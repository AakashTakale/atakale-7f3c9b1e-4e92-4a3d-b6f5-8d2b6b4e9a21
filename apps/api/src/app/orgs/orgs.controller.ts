import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OrganizationEntity } from '../entities/organization.entity';
import { AccessService } from '../rbac/access.service';

@Controller('orgs')
@UseGuards(JwtAuthGuard)
export class OrgsController {
  constructor(
    private access: AccessService,
    @InjectRepository(OrganizationEntity)
    private orgRepo: Repository<OrganizationEntity>,
  ) {}

  @Get()
  async list(@Req() req: any) {
    const userId = req.user.userId;
    const orgIds = await this.access.getAccessibleOrgIds(userId);
    if (orgIds.length === 0) return [];

    return this.orgRepo.find({
      where: { id: In(orgIds) },
      order: { name: 'ASC' },
    });
  }
}
