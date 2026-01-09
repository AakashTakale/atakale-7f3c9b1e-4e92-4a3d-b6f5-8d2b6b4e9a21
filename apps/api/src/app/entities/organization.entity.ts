import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('organizations')
export class OrganizationEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  // 2-level hierarchy: child org points to parent org (nullable)
  @Column({ type: 'text', nullable: true })
  parentOrgId!: string | null;
}
