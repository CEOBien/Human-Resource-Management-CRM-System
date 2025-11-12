import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleRepository } from './role.repository';
import { Role } from '../../database/entities/role.entity';
import { RoleDomain } from '../../../domain/authentication/entities/role.domain-entity';
import { Permission } from '../../database/entities/permission.entity';

describe('RoleRepository', () => {
  let repository: RoleRepository;
  let typeOrmRepository: jest.Mocked<Repository<Role>>;

  const mockRoleEntity: Role = {
    id: 1,
    name: 'admin',
    description: 'Administrator',
    isActive: true,
    permissions: [
      { id: 1, name: 'user.create' } as Permission,
      { id: 2, name: 'user.read' } as Permission,
    ],
    parentRoles: [],
    childRoles: [],
    users: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockTypeOrmRepository = {
      findOne: jest.fn(),
      find: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoleRepository,
        {
          provide: getRepositoryToken(Role),
          useValue: mockTypeOrmRepository,
        },
      ],
    }).compile();

    repository = module.get<RoleRepository>(RoleRepository);
    typeOrmRepository = module.get(getRepositoryToken(Role));
  });

  describe('findById', () => {
    it('should return role by id with relations', async () => {
      typeOrmRepository.findOne.mockResolvedValue(mockRoleEntity);

      const result = await repository.findById(1);

      expect(result).toBeInstanceOf(RoleDomain);
      expect(result?.name).toBe('admin');
      expect(result?.permissionNames).toEqual(['user.create', 'user.read']);
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['permissions', 'parentRoles', 'childRoles'],
      });
    });

    it('should return null if role not found', async () => {
      typeOrmRepository.findOne.mockResolvedValue(null);

      const result = await repository.findById(999);

      expect(result).toBeNull();
    });
  });

  describe('findByName', () => {
    it('should return role by name', async () => {
      typeOrmRepository.findOne.mockResolvedValue(mockRoleEntity);

      const result = await repository.findByName('admin');

      expect(result).toBeInstanceOf(RoleDomain);
      expect(result?.name).toBe('admin');
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { name: 'admin' },
        relations: ['permissions', 'parentRoles'],
      });
    });
  });

  describe('findByNameWithPermissions', () => {
    it('should return role with permissions', async () => {
      typeOrmRepository.findOne.mockResolvedValue(mockRoleEntity);

      const result = await repository.findByNameWithPermissions('admin');

      expect(result).toBeInstanceOf(RoleDomain);
      expect(result?.name).toBe('admin');
      expect(result?.permissionNames).toEqual(['user.create', 'user.read']);
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { name: 'admin', isActive: true },
        relations: ['permissions', 'parentRoles', 'childRoles'],
      });
    });
  });

  describe('findActiveRoles', () => {
    it('should return all active roles', async () => {
      typeOrmRepository.find.mockResolvedValue([mockRoleEntity]);

      const result = await repository.findActiveRoles();

      expect(result).toHaveLength(1);
      expect(result[0]).toBeInstanceOf(RoleDomain);
      expect(result[0].name).toBe('admin');
      expect(typeOrmRepository.find).toHaveBeenCalledWith({
        where: { isActive: true },
        relations: ['permissions', 'parentRoles'],
      });
    });
  });

  describe('save', () => {
    it('should save and return role', async () => {
      const domainRole = new RoleDomain(
        1,
        'admin',
        ['user.create'],
        ['admin'],
        'Administrator',
        true,
      );
      typeOrmRepository.save.mockResolvedValue(mockRoleEntity);
      typeOrmRepository.findOne.mockResolvedValue(mockRoleEntity);

      const result = await repository.save(domainRole);

      expect(result).toBeInstanceOf(RoleDomain);
      expect(typeOrmRepository.save).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete role', async () => {
      typeOrmRepository.delete.mockResolvedValue({ affected: 1 } as any);

      await repository.delete(1);

      expect(typeOrmRepository.delete).toHaveBeenCalledWith(1);
    });
  });
});

