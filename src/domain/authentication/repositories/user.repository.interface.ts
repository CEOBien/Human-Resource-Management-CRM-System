import { IRepository } from '../../../shared/domain/repository.interface';
import { User } from '../entities/user.entity';
import { Email } from '../value-objects/email.value-object';

/**
 * User Repository Interface
 * Defines contract for user persistence
 */
export interface IUserRepository extends IRepository<User> {
  findByEmail(email: Email): Promise<User | null>;
  findByEmailOrPhone(email: Email, phone?: string): Promise<User | null>;
  existsByEmail(email: Email): Promise<boolean>;
  findActiveUsers(): Promise<User[]>;
  findUsersByRole(role: string): Promise<User[]>;
}

/**
 * Injection token for User Repository
 * Used for dependency injection in NestJS
 */
export const USER_REPOSITORY_TOKEN = Symbol('IUserRepository');

