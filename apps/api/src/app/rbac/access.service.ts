import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { OrganizationEntity } from '../entities/organization.entity';
import { RoleAssignmentEntity, Role } from '../entities/role-assignment.entity';

export type Permission =
  | 'TASK_READ'
  | 'TASK_CREATE'
  | 'TASK_UPDATE'
  | 'TASK_DELETE'
  | 'AUDIT_READ';

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  Owner: [
    'TASK_READ',
    'TASK_CREATE',
    'TASK_UPDATE',
    'TASK_DELETE',
    'AUDIT_READ',
  ],
  Admin: [
    'TASK_READ',
    'TASK_CREATE',
    'TASK_UPDATE',
    'TASK_DELETE',
    'AUDIT_READ',
  ],
  Viewer: ['TASK_READ'],
};

@Injectable()
export class AccessService {
  constructor(
    @InjectRepository(OrganizationEntity)
    private orgRepo: Repository<OrganizationEntity>,
    @InjectRepository(RoleAssignmentEntity)
    private roleRepo: Repository<RoleAssignmentEntity>,
  ) {}

  /** Returns orgIds the user can access (direct + parent->child inheritance) */
  async getAccessibleOrgIds(userId: string): Promise<string[]> {
    const roles = await this.roleRepo.find({ where: { userId } });
    if (roles.length === 0) return [];

    const directOrgIds = roles.map((r) => r.orgId);

    // Include children of any org where user has a role (2-level only)
    const children = await this.orgRepo.find({
      where: { parentOrgId: In(directOrgIds) },
    });
    const childOrgIds = children.map((c) => c.id);

    return Array.from(new Set([...directOrgIds, ...childOrgIds]));
  }

  /** Determine effective role for a given org (direct role wins; else inherit from parent org) */
  async getEffectiveRole(userId: string, orgId: string): Promise<Role | null> {
    const direct = await this.roleRepo.findOne({ where: { userId, orgId } });
    if (direct) return direct.role;

    const org = await this.orgRepo.findOne({ where: { id: orgId } });
    if (!org?.parentOrgId) return null;

    const parent = await this.roleRepo.findOne({
      where: { userId, orgId: org.parentOrgId },
    });
    return parent?.role ?? null;
  }

  async hasPermission(
    userId: string,
    orgId: string,
    permission: Permission,
  ): Promise<boolean> {
    const role = await this.getEffectiveRole(userId, orgId);
    if (!role) return false;
    return ROLE_PERMISSIONS[role].includes(permission);
  }
}
