import { BaseEntity } from '../../../shared/domain/base.entity';

/**
 * Role Domain Entity
 * Domain representation of a role
 * This is separate from the database entity to maintain DDD principles
 */
export class RoleDomain extends BaseEntity<number> {
  private _name: string;
  private _description?: string;
  private _isActive: boolean;
  private _permissionNames: string[];
  private _accessibleRoleNames: string[];

  constructor(
    id: number,
    name: string,
    permissionNames: string[],
    accessibleRoleNames: string[],
    description?: string,
    isActive: boolean = true,
    createdAt?: Date,
    updatedAt?: Date,
  ) {
    super(id, createdAt, updatedAt);
    this._name = name;
    this._description = description;
    this._isActive = isActive;
    this._permissionNames = [...permissionNames];
    this._accessibleRoleNames = [...accessibleRoleNames];
  }

  get name(): string {
    return this._name;
  }

  get description(): string | undefined {
    return this._description;
  }

  get isActive(): boolean {
    return this._isActive;
  }

  get permissionNames(): string[] {
    return [...this._permissionNames];
  }

  get accessibleRoleNames(): string[] {
    return [...this._accessibleRoleNames];
  }

  hasPermission(permissionName: string): boolean {
    return this._permissionNames.includes(permissionName);
  }

  canAccessRole(roleName: string): boolean {
    return this._accessibleRoleNames.includes(roleName);
  }

  activate(): void {
    this._isActive = true;
    this.markAsUpdated();
  }

  deactivate(): void {
    this._isActive = false;
    this.markAsUpdated();
  }
}

