import { BaseEntity } from './base.entity';

/**
 * Repository Interface
 * Defines contract for data persistence
 */
export interface IRepository<T extends BaseEntity> {
  findById(id: T['id']): Promise<T | null>;
  findAll(): Promise<T[]>;
  save(entity: T): Promise<T>;
  update(entity: T): Promise<T>;
  delete(id: T['id']): Promise<void>;
}

export interface ISpecification<T extends BaseEntity> {
  isSatisfiedBy(entity: T): boolean;
}

