import { DataSource } from 'typeorm';
import { dataSourceConfig } from '../database.config';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { UserEntity } from '../entities/user.entity';

/**
 * Seed script to create initial roles and permissions
 * Run with: npm run seed:roles
 */
async function seedRoles() {
  const dataSource = new DataSource({
    ...dataSourceConfig(),
    entities: [Role, Permission, UserEntity],
  });

  try {
    await dataSource.initialize();
    console.log('Database connected successfully');

    const roleRepository = dataSource.getRepository(Role);
    const permissionRepository = dataSource.getRepository(Permission);

    // Create permissions
    const permissions = [
      {
        name: 'user.create',
        description: 'Create users',
        resource: 'user',
        action: 'create',
      },
      {
        name: 'user.read',
        description: 'Read users',
        resource: 'user',
        action: 'read',
      },
      {
        name: 'user.update',
        description: 'Update users',
        resource: 'user',
        action: 'update',
      },
      {
        name: 'user.delete',
        description: 'Delete users',
        resource: 'user',
        action: 'delete',
      },
      {
        name: 'role.manage',
        description: 'Manage roles and permissions',
        resource: 'role',
        action: 'manage',
      },
      {
        name: 'customer.create',
        description: 'Create customers',
        resource: 'customer',
        action: 'create',
      },
      {
        name: 'customer.read',
        description: 'Read customers',
        resource: 'customer',
        action: 'read',
      },
      {
        name: 'customer.update',
        description: 'Update customers',
        resource: 'customer',
        action: 'update',
      },
      {
        name: 'customer.delete',
        description: 'Delete customers',
        resource: 'customer',
        action: 'delete',
      },
      {
        name: 'order.manage',
        description: 'Manage orders',
        resource: 'order',
        action: 'manage',
      },
    ];

    console.log('Creating permissions...');
    const createdPermissions: Permission[] = [];
    for (const permData of permissions) {
      let permission = await permissionRepository.findOne({
        where: { name: permData.name },
      });

      if (!permission) {
        permission = permissionRepository.create(permData);
        permission = await permissionRepository.save(permission);
        console.log(`Created permission: ${permData.name}`);
      } else {
        console.log(`Permission already exists: ${permData.name}`);
      }
      createdPermissions.push(permission);
    }

    // Create roles with hierarchy
    const roles = [
      {
        name: 'admin',
        description: 'Administrator with full access',
        permissions: createdPermissions.map((p) => p.name),
      },
      {
        name: 'hr_manager',
        description: 'HR Manager with user management access',
        permissions: [
          'user.create',
          'user.read',
          'user.update',
          'customer.read',
        ],
      },
      {
        name: 'manager',
        description: 'Manager with team management access',
        permissions: [
          'user.read',
          'customer.create',
          'customer.read',
          'customer.update',
          'order.manage',
        ],
      },
      {
        name: 'employee',
        description: 'Regular employee with limited access',
        permissions: ['customer.read', 'order.manage'],
      },
      {
        name: 'customer_service',
        description: 'Customer service representative',
        permissions: [
          'customer.create',
          'customer.read',
          'customer.update',
          'order.manage',
        ],
      },
    ];

    console.log('\nCreating roles...');
    const createdRoles: Role[] = [];

    for (const roleData of roles) {
      let role = await roleRepository.findOne({
        where: { name: roleData.name },
        relations: ['permissions'],
      });

      if (!role) {
        role = roleRepository.create({
          name: roleData.name,
          description: roleData.description,
          isActive: true,
        });

        // Assign permissions
        const rolePermissions = createdPermissions.filter((p) =>
          roleData.permissions.includes(p.name),
        );
        role.permissions = rolePermissions;

        role = await roleRepository.save(role);
        console.log(`Created role: ${roleData.name} with ${rolePermissions.length} permissions`);
      } else {
        console.log(`Role already exists: ${roleData.name}`);
      }
      createdRoles.push(role);
    }

    // Set up role hierarchy
    console.log('\nSetting up role hierarchy...');
    const adminRole = createdRoles.find((r) => r.name === 'admin');
    const hrManagerRole = createdRoles.find((r) => r.name === 'hr_manager');
    const managerRole = createdRoles.find((r) => r.name === 'manager');
    const employeeRole = createdRoles.find((r) => r.name === 'employee');

    if (adminRole && hrManagerRole && managerRole && employeeRole) {
      // Admin can access all roles
      adminRole.parentRoles = [hrManagerRole, managerRole, employeeRole];
      await roleRepository.save(adminRole);

      // HR Manager can access manager and employee
      hrManagerRole.parentRoles = [managerRole, employeeRole];
      await roleRepository.save(hrManagerRole);

      // Manager can access employee
      managerRole.parentRoles = [employeeRole];
      await roleRepository.save(managerRole);

      console.log('Role hierarchy created successfully');
    }

    console.log('\n✅ Seed completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding roles:', error);
    process.exit(1);
  } finally {
    await dataSource.destroy();
  }
}

seedRoles();

