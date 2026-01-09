import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type TaskStatus = 'Todo' | 'InProgress' | 'Done';

@Entity('tasks')
export class TaskEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  orgId!: string;

  @Column()
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'text', nullable: true })
  category!: string | null;

  @Column({ type: 'text' })
  status!: TaskStatus;

  // for ordering within a column/list
  @Column({ type: 'int', default: 0 })
  order!: number;

  @Column()
  createdByUserId!: string;
}
