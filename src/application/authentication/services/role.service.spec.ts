import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { RoleService } from './role.service';
import { IRoleRepository, ROLE_REPOSITORY_TOKEN } from '../../../domain/authentication/repositories/role.repository.interface';
import { RoleDomain } from '../../../domain/authentication/entities/role.domain-entity';

describe('RoleService', () => {
  let service: RoleService;
  let roleRepository: jest.Mocked<IRoleRepository>;

  const mockRole = new RoleDomain(
    1,
    'admin',
    ['user.create', 'user.read'],
    ['admin', 'manager', 'employee'],
    'Administrator',
    true,
    new Date(),
    new Date(),
  );

  const mockManagerRole = new RoleDomain(
    2,
    'manager',
    ['user.read'],
    ['manager', 'employee'],
    'Manager',
    true,
    new Date(),
    new Date(),
  );

  beforeEach(async () => {
    const mockRoleRepository = {
      findById: jest.fn(),
      findAll: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByName: jest.fn(),
      findByNameWithPermissions: jest.fn(),
      findActiveRoles: jest.fn(),
      findRolesWithPermissions: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoleService,
        {
          provide: ROLE_REPOSITORY_TOKEN,
          useValue: mockRoleRepository,
        },
      ],
    }).compile();

    service = module.get<RoleService>(RoleService);
    roleRepository = module.get(ROLE_REPOSITORY_TOKEN);
  });

  describe('getRoleByName', () => {
    it('should return role by name', async () => {
      roleRepository.findByNameWithPermissions.mockResolvedValue(mockRole);

      const result = await service.getRoleByName('admin');

      expect(result).toEqual(mockRole);
      expect(roleRepository.findByNameWithPermissions).toHaveBeenCalledWith('admin');
    });

    it('should throw NotFoundException if role not found', async () => {
      roleRepository.findByNameWithPermissions.mockResolvedValue(null);

      await expect(service.getRoleByName('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getAllActiveRoles', () => {
    it('should return all active roles', async () => {
      roleRepository.findActiveRoles.mockResolvedValue([mockRole, mockManagerRole]);

      const result = await service.getAllActiveRoles();

      expect(result).toEqual([mockRole, mockManagerRole]);
      expect(roleRepository.findActiveRoles).toHaveBeenCalled();
    });
  });

  describe('getRolePermissions', () => {
    it('should return permissions for a role', async () => {
      roleRepository.findByNameWithPermissions.mockResolvedValue(mockRole);

      const result = await service.getRolePermissions('admin');

      expect(result).toEqual(mockRole.permissionNames);
    });
  });

  describe('hasPermission', () => {
    it('should return true if role has the permission', async () => {
      roleRepository.findByNameWithPermissions.mockResolvedValue(mockRole);

      const result = await service.hasPermission('admin', 'user.create');

      expect(result).toBe(true);
    });

    it('should return false if role does not have the permission', async () => {
      roleRepository.findByNameWithPermissions.mockResolvedValue(mockManagerRole);

      const result = await service.hasPermission('manager', 'user.create');

      expect(result).toBe(false);
    });
  });

  describe('canAccessRole', () => {
    it('should return true if user role can access required role', async () => {
      roleRepository.findByNameWithPermissions
        .mockResolvedValueOnce(mockRole)
        .mockResolvedValueOnce(mockManagerRole);

      const result = await service.canAccessRole('admin', 'manager');

      expect(result).toBe(true);
    });

    it('should return true if roles are the same', async () => {
      roleRepository.findByNameWithPermissions
        .mockResolvedValueOnce(mockRole)
        .mockResolvedValueOnce(mockRole);

      const result = await service.canAccessRole('admin', 'admin');

      expect(result).toBe(true);
    });

    it('should return false if user role cannot access required role', async () => {
      roleRepository.findByNameWithPermissions
        .mockResolvedValueOnce(mockManagerRole)
        .mockResolvedValueOnce(mockRole);

      const result = await service.canAccessRole('manager', 'admin');

      expect(result).toBe(false);
    });
  });

  describe('getAccessibleRoles', () => {
    it('should return list of accessible roles', async () => {
      roleRepository.findByNameWithPermissions.mockResolvedValue(mockRole);

      const result = await service.getAccessibleRoles('admin');

      expect(result).toContain('admin');
      expect(result).toContain('manager');
      expect(result).toContain('employee');
    });
  });
});

