# Hệ Thống Role và Permission với PostgreSQL

## Tổng Quan

Hệ thống đã được cải tiến để sử dụng PostgreSQL thay vì hardcode roles. Tất cả roles và permissions được lưu trữ trong database, cho phép quản lý linh hoạt và mở rộng dễ dàng.

## Cấu Trúc Database

### Bảng `roles`
- `id`: Primary key
- `name`: Tên role (unique)
- `description`: Mô tả role
- `isActive`: Trạng thái active/inactive
- `createdAt`, `updatedAt`: Timestamps

### Bảng `permissions`
- `id`: Primary key
- `name`: Tên permission (unique)
- `description`: Mô tả permission
- `resource`: Resource liên quan (ví dụ: 'user', 'customer')
- `action`: Action (ví dụ: 'create', 'read', 'update', 'delete')
- `createdAt`, `updatedAt`: Timestamps

### Bảng `role_permissions`
- Junction table cho quan hệ many-to-many giữa roles và permissions
- `role_id`: Foreign key đến roles
- `permission_id`: Foreign key đến permissions

### Bảng `role_hierarchy`
- Junction table cho quan hệ phân cấp roles
- `parent_role_id`: Role cha
- `child_role_id`: Role con
- Cho phép role cha có thể truy cập các quyền của role con

## Cài Đặt

### 1. Cài đặt Dependencies

```bash
npm install
```

### 2. Cấu hình Database

Tạo file `.env` trong thư mục root:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=crm_db
DB_SSL=false
NODE_ENV=development
```

### 3. Tạo Database

```sql
CREATE DATABASE crm_db;
```

### 4. Chạy Migrations

```bash
npm run migration:run
```

### 5. Seed Roles và Permissions

```bash
npm run seed:roles
```

Script này sẽ tạo:
- **Permissions**: user.create, user.read, user.update, user.delete, role.manage, customer.*, order.manage
- **Roles**: admin, hr_manager, manager, employee, customer_service
- **Role Hierarchy**: 
  - admin → có thể truy cập tất cả roles
  - hr_manager → có thể truy cập manager và employee
  - manager → có thể truy cập employee

## Sử Dụng

### UserRole Value Object

UserRole đã được cập nhật để hỗ trợ database:

```typescript
// Tạo từ database role entity
const role = UserRoleFactory.fromRoleEntity(roleEntity);

// Tạo từ role data
const role = UserRoleFactory.fromRoleData(
  'admin',
  ['user.create', 'user.read'],
  ['admin', 'manager']
);

// Kiểm tra permission
role.hasPermissionByName('user.create'); // true/false

// Kiểm tra có thể truy cập role khác không
role.canAccessRole('manager'); // true/false
```

### RoleService

```typescript
// Lấy role theo tên
const role = await roleService.getRoleByName('admin');

// Lấy tất cả permissions của role
const permissions = await roleService.getRolePermissions('admin');

// Kiểm tra role có permission không
const hasPermission = await roleService.hasPermission('admin', 'user.create');

// Kiểm tra role có thể truy cập role khác không
const canAccess = await roleService.canAccessRole('admin', 'manager');
```

## Cấu Trúc Files

```
src/
├── domain/
│   └── authentication/
│       ├── factories/
│       │   └── user-role.factory.ts          # Factory để tạo UserRole từ database
│       └── value-objects/
│           └── user-role.value-object.ts     # UserRole VO (đã cập nhật)
├── application/
│   └── authentication/
│       └── services/
│           └── role.service.ts                # Service quản lý roles
├── infrastructure/
│   ├── database/
│   │   ├── database.config.ts                 # Database configuration
│   │   ├── database.module.ts                 # Database module
│   │   ├── data-source.ts                     # TypeORM DataSource
│   │   ├── entities/
│   │   │   ├── role.entity.ts                 # Role entity
│   │   │   ├── permission.entity.ts           # Permission entity
│   │   │   └── user.entity.ts                  # User entity (database)
│   │   ├── migrations/
│   │   │   └── 1700000000000-CreateRolesAndPermissions.ts
│   │   └── scripts/
│   │       └── seed-roles.ts                  # Script seed roles
│   └── authentication/
│       └── repositories/
│           ├── role.repository.ts             # Role repository implementation
│           └── user.repository.ts             # User repository (đã cập nhật)
```

## Testing

Chạy tests:

```bash
# Tất cả tests
npm test

# Tests với coverage
npm run test:cov

# Tests watch mode
npm run test:watch
```

Test files:
- `user-role.value-object.spec.ts`
- `user-role.factory.spec.ts`
- `role.service.spec.ts`
- `role.repository.spec.ts`

## Migration Commands

```bash
# Generate migration (tự động)
npm run migration:generate -- src/infrastructure/database/migrations/MigrationName

# Chạy migrations
npm run migration:run

# Revert migration
npm run migration:revert
```

## Lưu Ý

1. **Synchronize**: Trong development, `synchronize: true` sẽ tự động sync schema. Trong production, nên tắt và dùng migrations.

2. **Role Hierarchy**: Role hierarchy cho phép role cha truy cập quyền của role con. Ví dụ: admin có thể làm mọi thứ mà manager, employee có thể làm.

3. **Backward Compatibility**: UserRole vẫn hỗ trợ các static methods cũ (admin(), manager(), etc.) nhưng khuyến khích sử dụng database-driven approach.

4. **Performance**: Khi load user, role và permissions được load cùng (eager loading) để tránh N+1 queries.

## Troubleshooting

### Lỗi kết nối database
- Kiểm tra PostgreSQL đang chạy
- Kiểm tra thông tin trong `.env`
- Kiểm tra database đã được tạo chưa

### Lỗi migration
- Đảm bảo database đã được tạo
- Kiểm tra quyền của user database
- Xem logs để biết lỗi cụ thể

### Roles không được seed
- Chạy lại `npm run seed:roles`
- Kiểm tra logs để xem lỗi
- Đảm bảo migrations đã chạy thành công

