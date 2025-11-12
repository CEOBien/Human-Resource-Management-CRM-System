import { UserRole } from '../value-objects/user-role.value-object';
import { RoleDomain } from '../entities/role.domain-entity';
import { Role } from '../../../infrastructure/database/entities/role.entity';

/**
 * UserRole Factory
 * Creates UserRole value objects from domain or database entities
 */
export class UserRoleFactory {
  /**
   * Create UserRole from domain Role entity (preferred)
   */
  static fromRoleDomain(role: RoleDomain): UserRole {
    return UserRole.fromDatabaseRole(
      role.name,
      role.permissionNames,
      role.accessibleRoleNames,
    );
  }

  /**
   * Create UserRole from database Role entity
   * @deprecated Use fromRoleDomain instead for better DDD compliance
   */
  static fromRoleEntity(role: Role): UserRole {
    const permissionNames = role.permissions
      ? role.permissions.map((p) => p.name)
      : [];

    const accessibleRoles = [role.name];
    if (role.parentRoles) {
      accessibleRoles.push(...role.parentRoles.map((r) => r.name));
    }

    return UserRole.fromDatabaseRole(role.name, permissionNames, accessibleRoles);
  }

  /**
   * Create UserRole from role name and permissions
   */
  static fromRoleData(
    roleName: string,
    permissionNames: string[],
    accessibleRoles?: string[],
  ): UserRole {
    return UserRole.fromDatabaseRole(roleName, permissionNames, accessibleRoles);
  }
}

