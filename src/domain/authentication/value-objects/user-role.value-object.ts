import { ValueObject } from '../../../shared/domain/value-object';
import { InvalidValueObjectException } from '../../../shared/exceptions';

interface UserRoleProps {
  value: string;
  permissions: string[];
  accessibleRoles?: string[];
}

/**
 * User Role Value Object
 * Represents user role with permissions
 * Now supports database-driven roles instead of hardcoded values
 */
export class UserRole extends ValueObject<UserRoleProps> {
  // Keep for backward compatibility, but prefer database
  private static readonly ROLES = {
    ADMIN: 'admin',
    HR_MANAGER: 'hr_manager',
    MANAGER: 'manager',
    EMPLOYEE: 'employee',
    CUSTOMER_SERVICE: 'customer_service',
  };

  private constructor(props: UserRoleProps) {
    super(props);
  }

  /**
   * Create UserRole from database role entity
   * This is the preferred method when using database
   */
  static fromDatabaseRole(
    roleName: string,
    permissionNames: string[],
    accessibleRoles?: string[],
  ): UserRole {
    if (!roleName || roleName.trim().length === 0) {
      throw new InvalidValueObjectException('Role cannot be empty');
    }

    return new UserRole({
      value: roleName,
      permissions: permissionNames,
      accessibleRoles: accessibleRoles || [roleName],
    });
  }

  /**
   * Create UserRole from role name
   * For backward compatibility - validates role exists
   */
  static create(role: string, permissions?: string[]): UserRole {
    if (!role || role.trim().length === 0) {
      throw new InvalidValueObjectException('Role cannot be empty');
    }

    // If permissions provided, use them (from database)
    if (permissions && permissions.length > 0) {
      return new UserRole({
        value: role,
        permissions,
        accessibleRoles: [role],
      });
    }

    // Fallback to hardcoded for backward compatibility
    // This should be removed once fully migrated to database
    const validRoles = Object.values(this.ROLES);
    if (!validRoles.includes(role)) {
      throw new InvalidValueObjectException(
        `Invalid role: ${role}. Valid roles are: ${validRoles.join(', ')}`,
      );
    }

    return new UserRole({
      value: role,
      permissions: [role], // Minimal permissions for backward compatibility
      accessibleRoles: [role],
    });
  }

  static admin(): UserRole {
    return this.create(this.ROLES.ADMIN);
  }

  static hrManager(): UserRole {
    return this.create(this.ROLES.HR_MANAGER);
  }

  static manager(): UserRole {
    return this.create(this.ROLES.MANAGER);
  }

  static employee(): UserRole {
    return this.create(this.ROLES.EMPLOYEE);
  }

  static customerService(): UserRole {
    return this.create(this.ROLES.CUSTOMER_SERVICE);
  }

  get value(): string {
    return this.props.value;
  }

  get permissions(): string[] {
    return [...this.props.permissions];
  }

  get accessibleRoles(): string[] {
    return [...(this.props.accessibleRoles || [this.props.value])];
  }

  hasPermission(requiredRole: UserRole): boolean {
    // Check if this role can access the required role
    return this.accessibleRoles.includes(requiredRole.value);
  }

  hasPermissionByName(permissionName: string): boolean {
    return this.props.permissions.includes(permissionName);
  }

  canAccessRole(roleName: string): boolean {
    return this.accessibleRoles.includes(roleName);
  }

  isAdmin(): boolean {
    return this.value === UserRole.ROLES.ADMIN || this.value === 'admin';
  }
}

