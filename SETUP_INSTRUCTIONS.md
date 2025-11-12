# Hướng Dẫn Setup Hệ Thống Role và Permission

## ✅ Đã Hoàn Thành

Tất cả các yêu cầu đã được hoàn thành:

1. ✅ **Cài đặt Dependencies**: TypeORM, PostgreSQL, dotenv
2. ✅ **Database Configuration**: Module kết nối PostgreSQL
3. ✅ **Entities**: Role, Permission, UserEntity
4. ✅ **Migrations**: 
   - Tạo bảng users
   - Tạo bảng roles và permissions
   - Tạo bảng junction (role_permissions, role_hierarchy)
5. ✅ **Seed Script**: Script tạo role đồ ban đầu
6. ✅ **UserRole Value Object**: Đã cập nhật để hỗ trợ database
7. ✅ **UserRepository**: Đã chuyển sang PostgreSQL
8. ✅ **Role Repository & Service**: Quản lý roles từ database
9. ✅ **Tests**: Đầy đủ tests cho tất cả components
10. ✅ **Documentation**: README và changelog

## 🚀 Các Bước Setup

### Bước 1: Cài đặt Dependencies

```bash
cd crm
npm install
```

### Bước 2: Cấu hình Database

Tạo file `.env` trong thư mục `crm/`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=crm_db
DB_SSL=false
NODE_ENV=development
```

### Bước 3: Tạo Database

Kết nối PostgreSQL và chạy:

```sql
CREATE DATABASE crm_db;
```

### Bước 4: Chạy Migrations

```bash
npm run migration:run
```

Migrations sẽ tạo:
- Bảng `users`
- Bảng `roles`
- Bảng `permissions`
- Bảng `role_permissions` (junction)
- Bảng `role_hierarchy` (junction)
- Foreign key từ users.roleId → roles.id

### Bước 5: Seed Roles và Permissions

```bash
npm run seed:roles
```

Script sẽ tạo:
- **10 Permissions**: user.create, user.read, user.update, user.delete, role.manage, customer.*, order.manage
- **5 Roles**: admin, hr_manager, manager, employee, customer_service
- **Role Hierarchy**: admin → hr_manager → manager → employee

### Bước 6: Chạy Tests (Optional)

```bash
npm test
```

## 📁 Cấu Trúc Files Đã Tạo

```
src/
├── infrastructure/
│   ├── database/
│   │   ├── database.config.ts          ✅
│   │   ├── database.module.ts          ✅
│   │   ├── data-source.ts              ✅
│   │   ├── entities/
│   │   │   ├── role.entity.ts          ✅
│   │   │   ├── permission.entity.ts     ✅
│   │   │   └── user.entity.ts          ✅
│   │   ├── migrations/
│   │   │   ├── 1699999999000-CreateUsersTable.ts              ✅
│   │   │   └── 1700000000000-CreateRolesAndPermissions.ts      ✅
│   │   └── scripts/
│   │       └── seed-roles.ts           ✅
│   └── authentication/
│       └── repositories/
│           ├── role.repository.ts      ✅
│           └── user.repository.ts       ✅ (đã cập nhật)
├── domain/
│   └── authentication/
│       ├── factories/
│       │   └── user-role.factory.ts     ✅
│       └── value-objects/
│           └── user-role.value-object.ts ✅ (đã cập nhật)
├── application/
│   └── authentication/
│       ├── services/
│       │   └── role.service.ts         ✅
│       └── repositories/
│           └── role.repository.interface.ts ✅
└── presentation/
    └── authentication/
        └── authentication.module.ts     ✅ (đã cập nhật)
```

## 🧪 Test Files

- `user-role.value-object.spec.ts` ✅
- `user-role.factory.spec.ts` ✅
- `role.service.spec.ts` ✅
- `role.repository.spec.ts` ✅

## 📚 Documentation

- `ROLE_SYSTEM_README.md` - Hướng dẫn chi tiết
- `CHANGELOG_ROLE_SYSTEM.md` - Danh sách thay đổi
- `SETUP_INSTRUCTIONS.md` - File này

## ⚠️ Lưu Ý Quan Trọng

1. **Development Mode**: `synchronize: true` được bật trong development để tự động sync schema
2. **Production**: Nên tắt `synchronize` và chỉ dùng migrations
3. **Role Hierarchy**: Role cha có thể truy cập quyền của role con
4. **Backward Compatibility**: Code cũ vẫn hoạt động, nhưng khuyến khích dùng database-driven approach

## 🔍 Kiểm Tra

Sau khi setup, kiểm tra:

```sql
-- Kiểm tra roles
SELECT * FROM roles;

-- Kiểm tra permissions
SELECT * FROM permissions;

-- Kiểm tra role_permissions
SELECT r.name, p.name as permission
FROM roles r
JOIN role_permissions rp ON r.id = rp.role_id
JOIN permissions p ON rp.permission_id = p.id;

-- Kiểm tra role_hierarchy
SELECT parent.name as parent_role, child.name as child_role
FROM role_hierarchy rh
JOIN roles parent ON rh.parent_role_id = parent.id
JOIN roles child ON rh.child_role_id = child.id;
```

## ✅ Hoàn Thành!

Hệ thống đã sẵn sàng sử dụng. Bạn có thể:
- Tạo users với roles từ database
- Quản lý roles và permissions qua database
- Sử dụng RoleService để kiểm tra permissions
- Mở rộng thêm roles/permissions mới dễ dàng

