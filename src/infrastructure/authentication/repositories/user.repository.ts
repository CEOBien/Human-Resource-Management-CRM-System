import { Injectable, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EntityNotFoundException } from '../../../shared/exceptions';
import { User } from '../../../domain/authentication/entities/user.entity';
import { Email } from '../../../domain/authentication/value-objects/email.value-object';
import { Password } from '../../../domain/authentication/value-objects/password.value-object';
import { UserRole } from '../../../domain/authentication/value-objects/user-role.value-object';
import { UserStatus } from '../../../domain/authentication/entities/user.entity';
import { IUserRepository } from '../../../domain/authentication/repositories/user.repository.interface';
import { IRoleRepository, ROLE_REPOSITORY_TOKEN } from '../../../domain/authentication/repositories/role.repository.interface';
import { UserEntity } from '../../database/entities/user.entity';
import { UserRoleFactory } from '../../../domain/authentication/factories/user-role.factory';

/**
 * User Repository Implementation
 * Infrastructure layer - handles data persistence with PostgreSQL
 */
@Injectable()
export class UserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @Inject(ROLE_REPOSITORY_TOKEN)
    private readonly roleRepository: IRoleRepository,
  ) {}

  private toDomain(userEntity: UserEntity): User {
    const email = Email.create(userEntity.email);
    const password = Password.fromHash(userEntity.password);
    
    // Get role from database and convert to UserRole value object
    // Prefer using RoleDomain for better DDD compliance
    let userRole: UserRole;
    if (userEntity.role) {
      // Convert database Role to RoleDomain first, then to UserRole
      const permissionNames = userEntity.role.permissions
        ? userEntity.role.permissions.map((p) => p.name)
        : [];
      
      const accessibleRoles = [userEntity.role.name];
      if (userEntity.role.parentRoles) {
        accessibleRoles.push(...userEntity.role.parentRoles.map((r) => r.name));
      }
      
      userRole = UserRole.fromDatabaseRole(
        userEntity.role.name,
        permissionNames,
        accessibleRoles,
      );
    } else if (userEntity.roleId) {
      // Fallback if role not loaded but roleId exists - should not happen in normal flow
      userRole = UserRole.create(userEntity.roleId.toString());
    } else {
      // No role assigned - use default role
      userRole = UserRole.create('employee');
    }

    const user = new User(
      userEntity.id,
      email,
      password,
      userEntity.fullName,
      userRole,
      userEntity.status as UserStatus,
      userEntity.createdAt,
      userEntity.updatedAt,
    );

    // Set optional fields using hydration methods (for reconstruction from database)
    // These methods don't trigger domain events as they're used for hydration
    user.hydratePhone(userEntity.phone ?? undefined);
    user.hydrateAvatar(userEntity.avatar ?? undefined);
    user.hydrateLastLoginAt(userEntity.lastLoginAt ?? undefined);
    user.hydrateEmailVerified(userEntity.isEmailVerified ?? false);
    user.hydrateTwoFactorEnabled(userEntity.twoFactorEnabled ?? false);

    return user;
  }

  private async toEntity(user: User): Promise<UserEntity> {
    const userEntity = new UserEntity();
    userEntity.id = user.id;
    userEntity.email = user.email.value;
    userEntity.password = user.password.hash;
    userEntity.fullName = user.fullName;
    userEntity.phone = user.phone ?? null;
    userEntity.avatar = user.avatar ?? null;
    
    // Find role by name to get the ID
    // This ensures roleId is always set correctly
    const role = await this.roleRepository.findByName(user.role.value);
    if (!role) {
      throw new EntityNotFoundException('Role', user.role.value);
    }
    userEntity.roleId = role.id;
    
    userEntity.status = user.status;
    userEntity.lastLoginAt = user.lastLoginAt ?? null;
    userEntity.isEmailVerified = user.isEmailVerified;
    userEntity.twoFactorEnabled = user.twoFactorEnabled;
    userEntity.createdAt = user.createdAt;
    userEntity.updatedAt = user.updatedAt;
    return userEntity;
  }

  // Common relations used across multiple queries
  private static readonly USER_RELATIONS = [
    'role',
    'role.permissions',
    'role.parentRoles',
  ] as const;

  async findById(id: number): Promise<User | null> {
    const userEntity = await this.userRepository.findOne({
      where: { id },
      relations: [...UserRepository.USER_RELATIONS],
    });

    if (!userEntity) {
      return null;
    }

    return this.toDomain(userEntity);
  }

  async findAll(): Promise<User[]> {
    const userEntities = await this.userRepository.find({
      relations: [...UserRepository.USER_RELATIONS],
    });

    return userEntities.map((entity) => this.toDomain(entity));
  }

  async save(entity: User): Promise<User> {
    const userEntity = await this.toEntity(entity);
    const savedEntity = await this.userRepository.save(userEntity);
    
    // Reload with relations - if findById returns null, something is wrong
    const reloaded = await this.findById(savedEntity.id);
    if (!reloaded) {
      throw new EntityNotFoundException('User', savedEntity.id);
    }
    return reloaded;
  }

  async update(entity: User): Promise<User> {
    const existing = await this.userRepository.findOne({ where: { id: entity.id } });
    if (!existing) {
      throw new EntityNotFoundException('User', entity.id);
    }

    const userEntity = await this.toEntity(entity);
    await this.userRepository.save(userEntity);
    
    // Reload with relations - if findById returns null, something is wrong
    const reloaded = await this.findById(entity.id);
    if (!reloaded) {
      throw new EntityNotFoundException('User', entity.id);
    }
    return reloaded;
  }

  async delete(id: number): Promise<void> {
    await this.userRepository.delete(id);
  }

  async findByEmail(email: Email): Promise<User | null> {
    const userEntity = await this.userRepository.findOne({
      where: { email: email.value },
      relations: [...UserRepository.USER_RELATIONS],
    });

    if (!userEntity) {
      return null;
    }

    return this.toDomain(userEntity);
  }

  async findByEmailOrPhone(email: Email, phone?: string): Promise<User | null> {
    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('role.permissions', 'permissions')
      .leftJoinAndSelect('role.parentRoles', 'parentRoles')
      .where('user.email = :email', { email: email.value });

    if (phone) {
      queryBuilder.orWhere('user.phone = :phone', { phone });
    }

    const userEntity = await queryBuilder.getOne();

    if (!userEntity) {
      return null;
    }

    return this.toDomain(userEntity);
  }

  async existsByEmail(email: Email): Promise<boolean> {
    const count = await this.userRepository.count({
      where: { email: email.value },
    });
    return count > 0;
  }

  async findActiveUsers(): Promise<User[]> {
    const userEntities = await this.userRepository.find({
      where: { status: UserStatus.ACTIVE },
      relations: [...UserRepository.USER_RELATIONS],
    });

    return userEntities.map((entity) => this.toDomain(entity));
  }

  async findUsersByRole(role: string): Promise<User[]> {
    const userEntities = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('role.permissions', 'permissions')
      .leftJoinAndSelect('role.parentRoles', 'parentRoles')
      .where('role.name = :role', { role })
      .getMany();

    return userEntities.map((entity) => this.toDomain(entity));
  }
}

