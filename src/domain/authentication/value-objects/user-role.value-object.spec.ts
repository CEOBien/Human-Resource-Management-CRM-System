import { UserRole } from './user-role.value-object';
import { InvalidValueObjectException } from '../../../shared/exceptions';

describe('UserRole Value Object', () => {
  describe('fromDatabaseRole', () => {
    it('should create UserRole from database role data', () => {
      const role = UserRole.fromDatabaseRole('admin', ['user.create', 'user.read'], ['admin', 'manager']);
      
      expect(role.value).toBe('admin');
      expect(role.permissions).toEqual(['user.create', 'user.read']);
      expect(role.accessibleRoles).toEqual(['admin', 'manager']);
    });

    it('should throw error if role name is empty', () => {
      expect(() => {
        UserRole.fromDatabaseRole('', ['permission1']);
      }).toThrow(InvalidValueObjectException);
    });

    it('should default accessibleRoles to role name if not provided', () => {
      const role = UserRole.fromDatabaseRole('employee', ['read']);
      
      expect(role.accessibleRoles).toEqual(['employee']);
    });
  });

  describe('create', () => {
    it('should create UserRole with provided permissions', () => {
      const role = UserRole.create('admin', ['user.create', 'user.read']);
      
      expect(role.value).toBe('admin');
      expect(role.permissions).toEqual(['user.create', 'user.read']);
    });

    it('should throw error if role is empty', () => {
      expect(() => {
        UserRole.create('');
      }).toThrow(InvalidValueObjectException);
    });
  });

  describe('hasPermission', () => {
    it('should return true if role can access required role', () => {
      const adminRole = UserRole.fromDatabaseRole('admin', ['all'], ['admin', 'manager', 'employee']);
      const managerRole = UserRole.fromDatabaseRole('manager', ['some'], ['manager']);
      
      expect(adminRole.hasPermission(managerRole)).toBe(true);
    });

    it('should return false if role cannot access required role', () => {
      const employeeRole = UserRole.fromDatabaseRole('employee', ['read'], ['employee']);
      const adminRole = UserRole.fromDatabaseRole('admin', ['all'], ['admin']);
      
      expect(employeeRole.hasPermission(adminRole)).toBe(false);
    });
  });

  describe('hasPermissionByName', () => {
    it('should return true if role has the permission', () => {
      const role = UserRole.fromDatabaseRole('admin', ['user.create', 'user.read']);
      
      expect(role.hasPermissionByName('user.create')).toBe(true);
      expect(role.hasPermissionByName('user.read')).toBe(true);
    });

    it('should return false if role does not have the permission', () => {
      const role = UserRole.fromDatabaseRole('employee', ['user.read']);
      
      expect(role.hasPermissionByName('user.create')).toBe(false);
    });
  });

  describe('canAccessRole', () => {
    it('should return true if role can access the specified role', () => {
      const role = UserRole.fromDatabaseRole('admin', ['all'], ['admin', 'manager', 'employee']);
      
      expect(role.canAccessRole('manager')).toBe(true);
      expect(role.canAccessRole('employee')).toBe(true);
    });

    it('should return false if role cannot access the specified role', () => {
      const role = UserRole.fromDatabaseRole('employee', ['read'], ['employee']);
      
      expect(role.canAccessRole('admin')).toBe(false);
    });
  });

  describe('isAdmin', () => {
    it('should return true for admin role', () => {
      const role = UserRole.fromDatabaseRole('admin', ['all']);
      
      expect(role.isAdmin()).toBe(true);
    });

    it('should return false for non-admin role', () => {
      const role = UserRole.fromDatabaseRole('employee', ['read']);
      
      expect(role.isAdmin()).toBe(false);
    });
  });
});

