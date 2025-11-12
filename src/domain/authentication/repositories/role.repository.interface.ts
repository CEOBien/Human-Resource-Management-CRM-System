import { IRepository } from '../../../shared/domain/repository.interface';
import { RoleDomain } from '../entities/role.domain-entity';

/**
 * Role Repository Interface
 * Defines contract for role persistence
 * Uses domain entity to maintain DDD principles
 */
export interface IRoleRepository extends IRepository<RoleDomain> {
  findByName(name: string): Promise<RoleDomain | null>;
  findByNameWithPermissions(name: string): Promise<RoleDomain | null>;
  findActiveRoles(): Promise<RoleDomain[]>;
  findRolesWithPermissions(): Promise<RoleDomain[]>;
}

/**
 * Injection token for Role Repository
 */
export const ROLE_REPOSITORY_TOKEN = Symbol('IRoleRepository');

