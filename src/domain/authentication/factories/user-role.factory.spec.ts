import { UserRoleFactory } from './user-role.factory';
import { UserRole } from '../value-objects/user-role.value-object';
import { RoleDomain } from '../entities/role.domain-entity';
import { Role } from '../../../infrastructure/database/entities/role.entity';
import { Permission } from '../../../infrastructure/database/entities/permission.entity';

describe('UserRoleFactory', () => {
  describe('fromRoleDomain', () => {
    it('should create UserRole from RoleDomain entity', () => {
      const roleDomain = new RoleDomain(
        1,
        'admin',
        ['user.create', 'user.read'],
        ['admin', 'manager', 'employee'],
        'Administrator',
        true,
      );

      const userRole = UserRoleFactory.fromRoleDomain(roleDomain);

      expect(userRole.value).toBe('admin');
      expect(userRole.permissions).toEqual(['user.create', 'user.read']);
      expect(userRole.accessibleRoles).toContain('admin');
      expect(userRole.accessibleRoles).toContain('manager');
      expect(userRole.accessibleRoles).toContain('employee');
    });

    it('should handle role without permissions', () => {
      const roleDomain = new RoleDomain(
        1,
        'employee',
        [],
        ['employee'],
        'Employee',
        true,
      );

      const userRole = UserRoleFactory.fromRoleDomain(roleDomain);

      expect(userRole.value).toBe('employee');
      expect(userRole.permissions).toEqual([]);
      expect(userRole.accessibleRoles).toEqual(['employee']);
    });
  });

  describe('fromRoleEntity', () => {
    it('should create UserRole from Role entity', () => {
      const permission1: Permission = {
        id: 1,
        name: 'user.create',
        description: 'Create users',
        resource: 'user',
        action: 'create',
      } as Permission;

      const permission2: Permission = {
        id: 2,
        name: 'user.read',
        description: 'Read users',
        resource: 'user',
        action: 'read',
      } as Permission;

      const parentRole: Role = {
        id: 2,
        name: 'manager',
        description: 'Manager',
        isActive: true,
        permissions: [],
        parentRoles: [],
        childRoles: [],
        users: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const role: Role = {
        id: 1,
        name: 'admin',
        description: 'Administrator',
        isActive: true,
        permissions: [permission1, permission2],
        parentRoles: [parentRole],
        childRoles: [],
        users: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const userRole = UserRoleFactory.fromRoleEntity(role);

      expect(userRole.value).toBe('admin');
      expect(userRole.permissions).toEqual(['user.create', 'user.read']);
      expect(userRole.accessibleRoles).toContain('admin');
      expect(userRole.accessibleRoles).toContain('manager');
    });

    it('should handle role without permissions', () => {
      const role: Role = {
        id: 1,
        name: 'employee',
        description: 'Employee',
        isActive: true,
        permissions: [],
        parentRoles: [],
        childRoles: [],
        users: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const userRole = UserRoleFactory.fromRoleEntity(role);

      expect(userRole.value).toBe('employee');
      expect(userRole.permissions).toEqual([]);
      expect(userRole.accessibleRoles).toEqual(['employee']);
    });
  });

  describe('fromRoleData', () => {
    it('should create UserRole from role data', () => {
      const userRole = UserRoleFactory.fromRoleData(
        'admin',
        ['user.create', 'user.read'],
        ['admin', 'manager'],
      );

      expect(userRole.value).toBe('admin');
      expect(userRole.permissions).toEqual(['user.create', 'user.read']);
      expect(userRole.accessibleRoles).toEqual(['admin', 'manager']);
    });

    it('should default accessibleRoles if not provided', () => {
      const userRole = UserRoleFactory.fromRoleData('employee', ['read']);

      expect(userRole.accessibleRoles).toEqual(['employee']);
    });
  });
});

