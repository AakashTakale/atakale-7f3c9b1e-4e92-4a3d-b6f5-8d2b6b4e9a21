import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type Role = 'Owner' | 'Admin' | 'Viewer';

@Entity('role_assignments')
export class RoleAssignmentEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @Column()
  orgId!: string;

  @Column({ type: 'text' })
  role!: Role;
}
