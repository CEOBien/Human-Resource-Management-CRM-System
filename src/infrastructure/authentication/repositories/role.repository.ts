import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../database/entities/role.entity';
import { IRoleRepository } from '../../../domain/authentication/repositories/role.repository.interface';
import { RoleDomain } from '../../../domain/authentication/entities/role.domain-entity';
import { EntityNotFoundException } from '../../../shared/exceptions';

/**
 * Role Repository Implementation
 * Infrastructure layer - handles role data persistence
 * Maps between database entities and domain entities
 */
@Injectable()
export class RoleRepository implements IRoleRepository {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  private toDomain(role: Role): RoleDomain {
    const permissionNames = role.permissions
      ? role.permissions.map((p) => p.name)
      : [];

    const accessibleRoleNames = [role.name];
    if (role.parentRoles) {
      accessibleRoleNames.push(...role.parentRoles.map((r) => r.name));
    }

    return new RoleDomain(
      role.id,
      role.name,
      permissionNames,
      accessibleRoleNames,
      role.description,
      role.isActive,
      role.createdAt,
      role.updatedAt,
    );
  }

  private toEntity(domain: RoleDomain): Partial<Role> {
    return {
      id: domain.id,
      name: domain.name,
      description: domain.description,
      isActive: domain.isActive,
    };
  }

  async findById(id: number): Promise<RoleDomain | null> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['permissions', 'parentRoles', 'childRoles'],
    });

    if (!role) {
      return null;
    }

    return this.toDomain(role);
  }

  async findAll(): Promise<RoleDomain[]> {
    const roles = await this.roleRepository.find({
      relations: ['permissions', 'parentRoles'],
      where: { isActive: true },
    });

    return roles.map((role) => this.toDomain(role));
  }

  async save(entity: RoleDomain): Promise<RoleDomain> {
    const roleData = this.toEntity(entity);
    const saved = await this.roleRepository.save(roleData as Role);
    
    // Reload with relations - if findById returns null, something is wrong
    const reloaded = await this.findById(saved.id);
    if (!reloaded) {
      throw new EntityNotFoundException('Role', saved.id);
    }
    return reloaded;
  }

  async update(entity: RoleDomain): Promise<RoleDomain> {
    const roleData = this.toEntity(entity);
    await this.roleRepository.save(roleData as Role);
    
    // Reload with relations - if findById returns null, something is wrong
    const reloaded = await this.findById(entity.id);
    if (!reloaded) {
      throw new EntityNotFoundException('Role', entity.id);
    }
    return reloaded;
  }

  async delete(id: number): Promise<void> {
    await this.roleRepository.delete(id);
  }

  async findByName(name: string): Promise<RoleDomain | null> {
    const role = await this.roleRepository.findOne({
      where: { name },
      relations: ['permissions', 'parentRoles'],
    });

    if (!role) {
      return null;
    }

    return this.toDomain(role);
  }

  async findByNameWithPermissions(name: string): Promise<RoleDomain | null> {
    const role = await this.roleRepository.findOne({
      where: { name, isActive: true },
      relations: ['permissions', 'parentRoles', 'childRoles'],
    });

    if (!role) {
      return null;
    }

    return this.toDomain(role);
  }

  async findActiveRoles(): Promise<RoleDomain[]> {
    const roles = await this.roleRepository.find({
      where: { isActive: true },
      relations: ['permissions', 'parentRoles'],
    });

    return roles.map((role) => this.toDomain(role));
  }

  async findRolesWithPermissions(): Promise<RoleDomain[]> {
    const roles = await this.roleRepository.find({
      relations: ['permissions', 'parentRoles', 'childRoles'],
      where: { isActive: true },
    });

    return roles.map((role) => this.toDomain(role));
  }
}

