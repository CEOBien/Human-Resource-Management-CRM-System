import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  JoinTable,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Permission } from './permission.entity';
import { UserEntity } from './user.entity';

/**
 * Role Entity
 * Represents a role in the system with hierarchical permissions
 */
@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: true })
  isActive: boolean;

  @ManyToMany(() => Permission, (permission) => permission.roles)
  @JoinTable({
    name: 'role_permissions',
    joinColumn: { name: 'role_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'permission_id', referencedColumnName: 'id' },
  })
  permissions: Permission[];

  @ManyToMany(() => Role, (role) => role.childRoles)
  @JoinTable({
    name: 'role_hierarchy',
    joinColumn: { name: 'parent_role_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'child_role_id', referencedColumnName: 'id' },
  })
  parentRoles: Role[];

  @ManyToMany(() => Role, (role) => role.parentRoles)
  childRoles: Role[];

  @OneToMany(() => UserEntity, (user) => user.role)
  users: UserEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

