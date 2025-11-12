import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { IRoleRepository, ROLE_REPOSITORY_TOKEN } from '../../../domain/authentication/repositories/role.repository.interface';
import { RoleDomain } from '../../../domain/authentication/entities/role.domain-entity';

/**
 * Role Service
 * Application service for role management
 * Uses domain entities to maintain DDD principles
 */
@Injectable()
export class RoleService {
  constructor(
    @Inject(ROLE_REPOSITORY_TOKEN)
    private readonly roleRepository: IRoleRepository,
  ) {}

  async getRoleByName(name: string): Promise<RoleDomain> {
    const role = await this.roleRepository.findByNameWithPermissions(name);
    if (!role) {
      throw new NotFoundException(`Role with name "${name}" not found`);
    }
    return role;
  }

  async getAllActiveRoles(): Promise<RoleDomain[]> {
    return this.roleRepository.findActiveRoles();
  }

  async getRolePermissions(roleName: string): Promise<string[]> {
    const role = await this.getRoleByName(roleName);
    return role.permissionNames;
  }

  async hasPermission(roleName: string, permissionName: string): Promise<boolean> {
    const role = await this.getRoleByName(roleName);
    return role.hasPermission(permissionName);
  }

  async canAccessRole(userRoleName: string, requiredRoleName: string): Promise<boolean> {
    const userRole = await this.getRoleByName(userRoleName);
    const requiredRole = await this.getRoleByName(requiredRoleName);

    // Same role
    if (userRole.name === requiredRole.name) {
      return true;
    }

    // Check hierarchy - user role can access if it can access the required role
    return userRole.canAccessRole(requiredRole.name);
  }

  async getAccessibleRoles(roleName: string): Promise<string[]> {
    const role = await this.getRoleByName(roleName);
    return role.accessibleRoleNames;
  }
}

