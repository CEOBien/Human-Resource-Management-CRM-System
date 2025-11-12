# Domain-Driven Design (DDD) Architecture - CRM System

## 📚 Tổng Quan về DDD

**Domain-Driven Design (DDD)** là một phương pháp phát triển phần mềm tập trung vào việc mô hình hóa phần mềm để phù hợp với domain (lĩnh vực nghiệp vụ) dựa trên kiến thức của các chuyên gia domain.

### Mục Tiêu của DDD

1. **Ubiquitous Language**: Sử dụng ngôn ngữ chung giữa developers và domain experts
2. **Rich Domain Model**: Business logic nằm trong domain layer, không phải trong database hoặc UI
3. **Bounded Context**: Chia hệ thống thành các context độc lập
4. **Separation of Concerns**: Tách biệt rõ ràng giữa business logic và technical details

---

## 🏗️ Kiến Trúc 4 Layer

Dự án được tổ chức theo kiến trúc DDD với 4 layer chính, tuân thủ **Dependency Inversion Principle**:

```
┌─────────────────────────────────────────────────────────┐
│              PRESENTATION LAYER                          │
│  (Controllers, REST API, HTTP Handlers)                 │
│  - Nhận request từ client                               │
│  - Validate input                                       │
│  - Gọi Application Layer                                │
└──────────────────┬──────────────────────────────────────┘
                   │ depends on
                   ▼
┌─────────────────────────────────────────────────────────┐
│              APPLICATION LAYER                           │
│  (Use Cases, Application Services, DTOs)                │
│  - Orchestrate domain objects                           │
│  - Coordinate transactions                              │
│  - Không chứa business logic                            │
└──────┬──────────────────────────────┬───────────────────┘
       │ depends on                    │ depends on
       ▼                              ▼
┌─────────────────────────────────────────────────────────┐
│              DOMAIN LAYER                                │
│  (Entities, Value Objects, Domain Services, Events)     │
│  - Business logic thuần túy                             │
│  - Không phụ thuộc vào bất kỳ layer nào                 │
│  - Core của hệ thống                                    │
└─────────────────────────────────────────────────────────┘
       ▲                              ▲
       │ implements                   │ implements
┌──────┴──────────────────────────────┴───────────────────┐
│              INFRASTRUCTURE LAYER                        │
│  (Repository Implementations, Database, External APIs)  │
│  - Technical implementation details                     │
│  - Database access                                      │
│  - External service integrations                        │
└─────────────────────────────────────────────────────────┘
```

### Cấu Trúc Thư Mục Chi Tiết

```
src/
├── shared/                    # Shared Kernel - Code dùng chung
│   ├── domain/               # Base classes cho DDD
│   │   ├── base.entity.ts           # Base Entity class
│   │   ├── aggregate-root.ts        # Aggregate Root base class
│   │   ├── value-object.ts          # Value Object base class
│   │   ├── domain-event.ts          # Domain Event base class
│   │   └── repository.interface.ts   # Repository interface
│   ├── exceptions/           # Domain exceptions
│   │   └── domain.exception.ts
│   ├── validation/           # Shared validation logic
│   │   └── domain-validators.ts
│   └── constants/            # Shared constants
│
├── domain/                   # DOMAIN LAYER - Business Logic
│   └── authentication/       # Authentication Bounded Context
│       ├── entities/                 # Aggregate Roots
│       │   ├── user.entity.ts        # User Aggregate Root
│       │   └── role.domain-entity.ts # Role Domain Entity
│       ├── value-objects/            # Immutable Value Objects
│       │   ├── email.value-object.ts
│       │   ├── password.value-object.ts
│       │   └── user-role.value-object.ts
│       ├── repositories/            # Repository Interfaces (Contracts)
│       │   ├── user.repository.interface.ts
│       │   └── role.repository.interface.ts
│       ├── factories/               # Domain Factories
│       │   └── user-role.factory.ts
│       ├── events/                   # Domain Events
│       │   └── user-logged-in.event.ts
│       └── index.ts
│
├── application/              # APPLICATION LAYER - Use Cases
│   └── authentication/
│       ├── use-cases/                # Application Use Cases
│       │   └── login.use-case.ts
│       ├── services/                 # Application Services
│       │   └── role.service.ts
│       ├── dto/                      # Data Transfer Objects
│       │   └── login.dto.ts
│       └── index.ts
│
├── infrastructure/           # INFRASTRUCTURE LAYER - Technical Details
│   ├── authentication/
│   │   └── repositories/             # Repository Implementations
│   │       ├── user.repository.ts    # Implements IUserRepository
│   │       └── role.repository.ts    # Implements IRoleRepository
│   └── database/                      # Database Infrastructure
│       ├── database.config.ts         # Database configuration
│       ├── database.module.ts        # Database module
│       ├── entities/                  # TypeORM Entities (Database)
│       │   ├── user.entity.ts        # UserEntity (DB)
│       │   ├── role.entity.ts        # Role (DB)
│       │   └── permission.entity.ts
│       ├── migrations/                # Database migrations
│       └── scripts/                    # Seed scripts
│
└── presentation/             # PRESENTATION LAYER - API
    └── authentication/
        ├── controllers/               # REST Controllers
        │   └── auth.controller.ts
        ├── authentication.module.ts   # NestJS Module
        └── index.ts
```

---

## 📖 Chi Tiết Từng Layer

### 1. Domain Layer (Business Logic Core)

**Mục đích**: Chứa toàn bộ business logic, không phụ thuộc vào bất kỳ layer nào.

#### 1.1. Aggregate Root (Entity) - Gốc Tập Hợp

**Aggregate Root** là entity chính của một aggregate, đảm bảo consistency boundary.

**Giải thích đơn giản**:
- Aggregate Root giống như "người đại diện" hoặc "cửa chính" của một nhóm dữ liệu liên quan
- Ví dụ: `User` là Aggregate Root, nó quản lý Email, Password, Role của user đó
- Tất cả thao tác với user phải đi qua `User` entity, không thể truy cập trực tiếp Email hay Password từ bên ngoài
- Giống như muốn vào nhà, bạn phải đi qua cửa chính, không thể vào từ cửa sổ

**Đặc điểm**:
- Có unique identity (ID) - mỗi Aggregate Root có ID riêng biệt
- Quản lý các entities con trong aggregate - quản lý các phần tử con bên trong
- Đảm bảo business rules được tuân thủ - đảm bảo các quy tắc nghiệp vụ được thực hiện đúng
- Phát sinh Domain Events khi có thay đổi quan trọng - thông báo khi có sự kiện quan trọng xảy ra

**Ví dụ: `User` Aggregate Root**

```typescript
// domain/authentication/entities/user.entity.ts
export class User extends AggregateRoot<number> {
  private _email: Email;              // Value Object
  private _password: Password;        // Value Object
  private _role: UserRole;           // Value Object
  private _status: UserStatus;
  
  // Business methods - chứa business logic
  login(): void {
    // Business rule: User phải active mới được login
    if (this._status !== UserStatus.ACTIVE) {
      throw new BusinessRuleViolationException('User account is not active');
    }
    
    this._lastLoginAt = new Date();
    this.markAsUpdated();
    
    // Phát sinh Domain Event
    this.addDomainEvent(
      new UserLoggedInEvent(this.id, this._email.value, new Date())
    );
  }
  
  canAccess(requiredRole: UserRole): boolean {
    // Business logic: Kiểm tra quyền truy cập
    return this._role.hasPermission(requiredRole);
  }
}
```

**Nguyên tắc**:
- ✅ Business logic nằm trong entity
- ✅ Validation và business rules được enforce
- ✅ Phát sinh Domain Events cho các hành động quan trọng
- ❌ Không có dependency vào infrastructure (database, external services)

#### 1.2. Value Objects - Đối Tượng Giá Trị

**Value Objects** là immutable objects được so sánh bằng value, không có identity.

**Giải thích đơn giản**:
- Value Object giống như "giá trị" có ý nghĩa, không phải "vật thể" có ID
- Ví dụ: Email "user@example.com" là một Value Object - nó có giá trị và được validate, nhưng không có ID riêng
- Giống như số tiền: 100.000 VNĐ là một giá trị, không phải một vật thể có ID
- Không thể thay đổi sau khi tạo (immutable) - giống như bạn không thể sửa một tờ tiền thành giá trị khác
- So sánh bằng giá trị: 2 email giống nhau thì bằng nhau, không cần so sánh ID

**Đặc điểm**:
- Immutable (không thể thay đổi sau khi tạo) - một khi tạo ra thì không đổi
- So sánh bằng value, không phải identity - so sánh nội dung, không so sánh ID
- Không có ID - không có mã định danh riêng
- Tự validate khi tạo - tự kiểm tra tính hợp lệ khi được tạo
- Có thể chứa business logic liên quan đến value đó - có thể chứa logic nghiệp vụ

**Ví dụ: `Email` Value Object**

```typescript
// domain/authentication/value-objects/email.value-object.ts
export class Email extends ValueObject<EmailProps> {
  private constructor(props: EmailProps) {
    super(props); // Object.freeze() để đảm bảo immutability
  }
  
  static create(email: string): Email {
    // Validation khi tạo
    const normalizedEmail = validateEmail(email);
    return new Email({ value: normalizedEmail });
  }
  
  get value(): string {
    return this.props.value; // Read-only
  }
  
  get domain(): string {
    // Business logic: Extract domain từ email
    return this.props.value.split('@')[1];
  }
  
  equals(vo?: Email): boolean {
    // So sánh bằng value
    return vo?.value === this.value;
  }
}
```

**Ví dụ: `Password` Value Object**

```typescript
// domain/authentication/value-objects/password.value-object.ts
export class Password extends ValueObject<PasswordProps> {
  // Chỉ lưu hash, không bao giờ lưu plain text
  private constructor(props: PasswordProps) {
    super(props);
  }
  
  static createFromPlainText(plainPassword: string): Password {
    // Validation: Kiểm tra strength
    validatePasswordStrength(plainPassword);
    
    // Hash password
    const hashedValue = this.hashPassword(plainPassword);
    return new Password({ hashedValue });
  }
  
  compare(plainPassword: string): boolean {
    // So sánh password
    return bcrypt.compareSync(plainPassword, this.props.hashedValue);
  }
}
```

**Khi nào dùng Value Object**:
- ✅ Khi cần validation và business rules cho một giá trị
- ✅ Khi muốn đảm bảo immutability
- ✅ Khi giá trị có ý nghĩa business (Email, Money, Address)
- ❌ Không dùng cho entities có identity

#### 1.3. Domain Entities (Non-Aggregate Root) - Thực Thể Miền

**Domain Entities** là entities không phải Aggregate Root, nhưng vẫn có identity và business logic.

**Giải thích đơn giản**:
- Domain Entity là một "vật thể" có ID và có thể thay đổi
- Khác với Aggregate Root: không phải là "cửa chính", không quản lý các entities khác
- Vẫn có business logic và identity riêng
- Ví dụ: `RoleDomain` là một entity có ID, có thể thay đổi tên, permissions, nhưng không phải là Aggregate Root

**Ví dụ: `RoleDomain` Entity**

```typescript
// domain/authentication/entities/role.domain-entity.ts
export class RoleDomain extends BaseEntity<number> {
  private _name: string;
  private _permissionNames: string[];
  private _accessibleRoleNames: string[];
  
  hasPermission(permissionName: string): boolean {
    return this._permissionNames.includes(permissionName);
  }
  
  canAccessRole(roleName: string): boolean {
    return this._accessibleRoleNames.includes(roleName);
  }
}
```

**Khác biệt với Aggregate Root**:
- Không extend `AggregateRoot`
- Không phát sinh Domain Events
- Vẫn có identity và business logic

#### 1.4. Repository Interfaces - Giao Diện Kho Lưu Trữ

**Repository Interfaces** định nghĩa contracts cho data access, nằm trong Domain Layer.

**Giải thích đơn giản**:
- Repository Interface giống như "bản hợp đồng" định nghĩa các thao tác với dữ liệu
- Giống như catalog thư viện: định nghĩa bạn có thể làm gì (tìm sách, mượn sách), nhưng không nói cách làm
- Domain Layer chỉ định nghĩa "làm gì" (interface), Infrastructure Layer sẽ implement "làm như thế nào" (dùng PostgreSQL, MongoDB, v.v.)
- Ví dụ: Interface nói "tìm user theo email", Implementation sẽ làm bằng cách query database

**Nguyên tắc**:
- ✅ Interface được định nghĩa trong Domain Layer - giao diện nằm ở tầng domain
- ✅ Sử dụng Domain Entities, không phải Database Entities - dùng entities của domain, không dùng entities của database
- ✅ Không có implementation details - không có chi tiết cách thực hiện

**Ví dụ: `IUserRepository` Interface**

```typescript
// domain/authentication/repositories/user.repository.interface.ts
export interface IUserRepository extends IRepository<User> {
  // Domain methods - sử dụng Domain types
  findByEmail(email: Email): Promise<User | null>;
  findByEmailOrPhone(email: Email, phone?: string): Promise<User | null>;
  existsByEmail(email: Email): Promise<boolean>;
  findActiveUsers(): Promise<User[]>;
  findUsersByRole(role: string): Promise<User[]>;
}

// Injection token cho Dependency Injection
export const USER_REPOSITORY_TOKEN = Symbol('IUserRepository');
```

#### 1.5. Domain Events - Sự Kiện Miền

**Domain Events** đại diện cho các sự kiện quan trọng xảy ra trong domain.

**Giải thích đơn giản**:
- Domain Event giống như "thông báo" khi có sự kiện quan trọng xảy ra
- Ví dụ: Khi user đăng nhập → phát sinh event "UserLoggedIn"
- Event này có thể trigger các hành động khác: gửi email, log security, cập nhật analytics
- Giống như chuông báo: khi có sự kiện, các phần khác của hệ thống được thông báo và có thể phản ứng

**Mục đích**:
- Decouple các bounded contexts - tách biệt các ngữ cảnh, giảm phụ thuộc
- Thông báo cho các handlers về thay đổi quan trọng - báo cho các xử lý về thay đổi
- Enable event-driven architecture - cho phép kiến trúc hướng sự kiện

**Ví dụ: `UserLoggedInEvent`**

```typescript
// domain/authentication/events/user-logged-in.event.ts
export class UserLoggedInEvent extends DomainEvent {
  constructor(
    public readonly userId: number,
    public readonly email: string,
    public readonly loginTime: Date,
  ) {
    super();
  }
}
```

**Sử dụng trong Aggregate Root**:

```typescript
login(): void {
  // ... business logic ...
  
  // Phát sinh event
  this.addDomainEvent(
    new UserLoggedInEvent(this.id, this._email.value, new Date())
  );
}
```

#### 1.6. Domain Factories

**Factories** tạo ra các domain objects phức tạp, đảm bảo tính hợp lệ.

**Ví dụ: `UserRoleFactory`**

```typescript
// domain/authentication/factories/user-role.factory.ts
export class UserRoleFactory {
  // Tạo UserRole từ RoleDomain (preferred)
  static fromRoleDomain(role: RoleDomain): UserRole {
    return UserRole.fromDatabaseRole(
      role.name,
      role.permissionNames,
      role.accessibleRoleNames,
    );
  }
}
```

---

### 2. Application Layer (Use Cases)

**Mục đích**: Orchestrate domain objects để thực hiện use cases, không chứa business logic.

#### 2.1. Use Cases - Trường Hợp Sử Dụng

**Use Cases** đại diện cho một hành động cụ thể mà user muốn thực hiện.

**Giải thích đơn giản**:
- Use Case giống như "công việc" mà user muốn làm: đăng nhập, tạo đơn hàng, đổi mật khẩu
- Mỗi use case = một class riêng, làm một việc cụ thể
- Use Case không chứa business logic, chỉ "điều phối" (orchestrate) các domain objects
- Giống như người quản lý: không làm việc cụ thể, nhưng điều phối các bộ phận để hoàn thành công việc
- Ví dụ: LoginUseCase không tự validate password, mà gọi User entity để validate

**Đặc điểm**:
- Một use case = một class - mỗi use case là một class riêng
- Orchestrate domain objects - điều phối các đối tượng domain
- Handle transactions - xử lý giao dịch
- Map giữa DTOs và Domain objects - chuyển đổi giữa DTO và Domain objects
- Không chứa business logic - không chứa logic nghiệp vụ (logic nằm trong Domain)

**Ví dụ: `LoginUseCase`**

```typescript
// application/authentication/use-cases/login.use-case.ts
@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN)
    private readonly userRepository: IUserRepository, // Interface, không phải implementation
  ) {}

  async execute(loginDto: LoginDto): Promise<LoginResponseDto> {
    // 1. Convert DTO to Domain object
    const email = Email.create(loginDto.email);
    
    // 2. Load domain entity
    const user = await this.userRepository.findByEmail(email);
    
    // 3. Business validation (delegate to domain)
    if (!user || !user.isActive()) {
      throw new UnauthorizedException('Invalid credentials');
    }
    
    // 4. Business logic (trong domain)
    if (!user.password.compare(loginDto.password)) {
      throw new UnauthorizedException('Invalid credentials');
    }
    
    // 5. Execute domain method
    user.login(); // Phát sinh Domain Event
    
    // 6. Persist changes
    await this.userRepository.update(user);
    
    // 7. Map to DTO
    return {
      token: this.generateToken(user),
      user: this.mapUserToDto(user),
    };
  }
}
```

**Nguyên tắc**:
- ✅ Một use case = một business action
- ✅ Orchestrate, không implement business logic
- ✅ Handle transactions và error handling
- ❌ Không chứa business rules (nằm trong Domain)

#### 2.2. Application Services

**Application Services** cung cấp các services ở application level, không phải domain level.

**Ví dụ: `RoleService`**

```typescript
// application/authentication/services/role.service.ts
@Injectable()
export class RoleService {
  constructor(
    @Inject(ROLE_REPOSITORY_TOKEN)
    private readonly roleRepository: IRoleRepository,
  ) {}

  async getRoleByName(name: string): Promise<RoleDomain> {
    const role = await this.roleRepository.findByNameWithPermissions(name);
    if (!role) {
      throw new NotFoundException(`Role "${name}" not found`);
    }
    return role;
  }
  
  async hasPermission(roleName: string, permissionName: string): Promise<boolean> {
    const role = await this.getRoleByName(roleName);
    return role.hasPermission(permissionName); // Delegate to domain
  }
}
```

#### 2.3. DTOs (Data Transfer Objects) - Đối Tượng Chuyển Dữ Liệu

**DTOs** là objects để transfer data giữa layers, không có business logic.

**Giải thích đơn giản**:
- DTO giống như "hộp đựng dữ liệu" để chuyển dữ liệu giữa các tầng
- Không có business logic, chỉ chứa dữ liệu
- Giống như form đăng nhập: chỉ chứa email và password, không có logic xử lý
- Dùng để nhận dữ liệu từ client (HTTP request) và trả về dữ liệu cho client
- Tách biệt "dữ liệu bên ngoài" (DTO) với "dữ liệu bên trong" (Domain Entity)

**Mục đích**:
- Transfer data qua network (HTTP) - chuyển dữ liệu qua mạng
- Tách biệt internal domain model với external API - tách biệt model nội bộ với API bên ngoài
- Validation input/output - kiểm tra dữ liệu đầu vào/đầu ra

**Ví dụ: `LoginDto`**

```typescript
// application/authentication/dto/login.dto.ts
export class LoginDto {
  @IsEmail()
  email: string;
  
  @IsString()
  @MinLength(6)
  password: string;
  
  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean;
}
```

---

### 3. Infrastructure Layer (Technical Implementation)

**Mục đích**: Implement các technical details, database access, external services.

#### 3.1. Repository Implementations

**Repository Implementations** implement các repository interfaces từ Domain Layer.

**Đặc điểm**:
- Map giữa Database Entities và Domain Entities
- Handle database operations
- Implement technical details

**Ví dụ: `UserRepository` Implementation**

```typescript
// infrastructure/authentication/repositories/user.repository.ts
@Injectable()
export class UserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity) // TypeORM repository
    private readonly userRepository: Repository<UserEntity>,
    @Inject(ROLE_REPOSITORY_TOKEN)
    private readonly roleRepository: IRoleRepository,
  ) {}

  // Map Database Entity → Domain Entity
  private toDomain(userEntity: UserEntity): User {
    const email = Email.create(userEntity.email);
    const password = Password.fromHash(userEntity.password);
    
    // Convert role từ database entity sang domain
    const role = // ... mapping logic ...
    
    return new User(
      userEntity.id,
      email,
      password,
      userEntity.fullName,
      role,
      userEntity.status as UserStatus,
      userEntity.createdAt,
      userEntity.updatedAt,
    );
  }

  // Map Domain Entity → Database Entity
  private async toEntity(user: User): Promise<UserEntity> {
    const userEntity = new UserEntity();
    userEntity.id = user.id;
    userEntity.email = user.email.value; // Extract value from VO
    userEntity.password = user.password.hash;
    // ... mapping ...
    
    // Find role ID from domain role name
    const role = await this.roleRepository.findByName(user.role.value);
    if (!role) {
      throw new EntityNotFoundException('Role', user.role.value);
    }
    userEntity.roleId = role.id;
    
    return userEntity;
  }

  async findByEmail(email: Email): Promise<User | null> {
    const userEntity = await this.userRepository.findOne({
      where: { email: email.value },
      relations: ['role', 'role.permissions'],
    });
    
    if (!userEntity) {
      return null;
    }
    
    return this.toDomain(userEntity); // Convert to domain
  }
}
```

**Mapping Pattern**:
- `toDomain()`: Database Entity → Domain Entity
- `toEntity()`: Domain Entity → Database Entity
- Đảm bảo Domain Layer không biết về database structure

#### 3.2. Database Entities

**Database Entities** là TypeORM entities, chỉ dùng trong Infrastructure Layer.

**Ví dụ: `UserEntity` (Database)**

```typescript
// infrastructure/database/entities/user.entity.ts
@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn()
  id: number;
  
  @Column({ unique: true })
  email: string; // Plain string, không phải Email VO
  
  @Column()
  password: string; // Hash string
  
  @Column()
  roleId: number; // Foreign key
  
  @ManyToOne(() => Role)
  @JoinColumn({ name: 'roleId' })
  role: Role; // Database entity, không phải Domain entity
}
```

**Nguyên tắc**:
- ✅ Database entities chỉ tồn tại trong Infrastructure Layer
- ✅ Domain Layer không biết về database entities
- ✅ Mapping được thực hiện trong Repository implementations

---

### 4. Presentation Layer (API)

**Mục đích**: Handle HTTP requests, validate input, call Application Layer.

#### 4.1. Controllers

**Controllers** handle HTTP requests và responses.

**Ví dụ: `AuthController`**

```typescript
// presentation/authentication/controllers/auth.controller.ts
@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase, // Use case từ Application Layer
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto): Promise<LoginResponseDto> {
    // Delegate to use case
    return this.loginUseCase.execute(loginDto);
  }
}
```

**Nguyên tắc**:
- ✅ Controllers rất mỏng, chỉ delegate
- ✅ Validation được thực hiện bằng class-validator
- ✅ Không có business logic

#### 4.2. Modules

**Modules** wire up dependencies sử dụng Dependency Injection.

**Ví dụ: `AuthenticationModule`**

```typescript
// presentation/authentication/authentication.module.ts
@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity, Role, Permission]), // Database entities
  ],
  controllers: [AuthController],
  providers: [
    LoginUseCase,
    RoleService,
    {
      provide: USER_REPOSITORY_TOKEN, // Interface token
      useClass: UserRepository,       // Implementation
    },
    {
      provide: ROLE_REPOSITORY_TOKEN,
      useClass: RoleRepository,
    },
  ],
  exports: [LoginUseCase, RoleService],
})
export class AuthenticationModule {}
```

---

## 🔄 Dependency Flow và Rules

### Dependency Rule (Quan Trọng nhất!)

```
Presentation → Application → Domain
Infrastructure → Application → Domain
```

**Nguyên tắc**:
1. **Domain Layer**: Không phụ thuộc vào bất kỳ layer nào
2. **Application Layer**: Chỉ phụ thuộc vào Domain Layer
3. **Infrastructure Layer**: Phụ thuộc vào Domain và Application
4. **Presentation Layer**: Phụ thuộc vào Application và Domain

### Ví Dụ Dependency Flow

```
HTTP Request
    ↓
AuthController (Presentation)
    ↓
LoginUseCase (Application)
    ↓
IUserRepository (Domain Interface)
    ↓
UserRepository (Infrastructure Implementation)
    ↓
UserEntity (Database Entity)
    ↓
PostgreSQL Database
```

### Dependency Injection Pattern

```typescript
// ✅ ĐÚNG: Application Layer inject interface
@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN) // Interface token
    private readonly userRepository: IUserRepository, // Interface type
  ) {}
}

// ✅ ĐÚNG: Module wire implementation
@Module({
  providers: [
    {
      provide: USER_REPOSITORY_TOKEN, // Interface
      useClass: UserRepository,        // Implementation
    },
  ],
})

// ❌ SAI: Application Layer inject implementation trực tiếp
@Injectable()
export class LoginUseCase {
  constructor(
    private readonly userRepository: UserRepository, // ❌ Implementation, không phải interface
  ) {}
}
```

---

## 🎯 DDD Patterns và Concepts

### 1. Aggregate và Aggregate Root

**Aggregate**: Một cluster của entities và value objects được coi như một đơn vị.

**Aggregate Root**: Entity chính của aggregate, là entry point duy nhất.

**Ví dụ: User Aggregate**

```
User (Aggregate Root)
├── Email (Value Object)
├── Password (Value Object)
├── UserRole (Value Object)
└── UserStatus (Enum)
```

**Rules**:
- Chỉ Aggregate Root được reference từ bên ngoài
- Tất cả changes phải đi qua Aggregate Root
- Aggregate đảm bảo consistency boundary

### 2. Value Objects vs Entities

| Đặc điểm | Entity | Value Object |
|----------|--------|--------------|
| Identity | Có ID | Không có ID |
| Mutability | Có thể thay đổi | Immutable |
| Comparison | So sánh bằng ID | So sánh bằng value |
| Lifecycle | Có lifecycle | Không có lifecycle |
| Ví dụ | User, Order | Email, Money, Address |

### 3. Repository Pattern

**Mục đích**: Abstract data access, cho phép Domain Layer không phụ thuộc vào database.

**Flow**:
```
Domain Layer
  ↓ (defines)
IUserRepository (Interface)
  ↑ (implements)
Infrastructure Layer
  ↓ (uses)
UserRepository (Implementation)
  ↓ (uses)
TypeORM / Database
```

### 4. Domain Events Pattern

**Mục đích**: Decouple các bounded contexts, enable event-driven architecture.

**Flow**:
```
User.login() (Domain)
  ↓
addDomainEvent(new UserLoggedInEvent(...))
  ↓
Repository.save(user)
  ↓
Event Handler (Application/Infrastructure)
  ↓
Send notification, Update analytics, etc.
```

---

## 📝 Ví Dụ Thực Tế: Login Flow

### 1. HTTP Request đến Controller

```typescript
// Presentation Layer
@Post('login')
async login(@Body() loginDto: LoginDto) {
  return this.loginUseCase.execute(loginDto);
}
```

### 2. Use Case Orchestrates

```typescript
// Application Layer
async execute(loginDto: LoginDto) {
  // Convert DTO → Domain
  const email = Email.create(loginDto.email);
  
  // Load domain entity
  const user = await this.userRepository.findByEmail(email);
  
  // Business validation
  if (!user || !user.isActive()) {
    throw new UnauthorizedException();
  }
  
  // Business logic (trong domain)
  if (!user.password.compare(loginDto.password)) {
    throw new UnauthorizedException();
  }
  
  // Execute domain method (phát sinh event)
  user.login();
  
  // Persist
  await this.userRepository.update(user);
  
  // Map to DTO
  return this.mapToDto(user);
}
```

### 3. Domain Entity Business Logic

```typescript
// Domain Layer
login(): void {
  // Business rule
  if (this._status !== UserStatus.ACTIVE) {
    throw new BusinessRuleViolationException('User not active');
  }
  
  // Update state
  this._lastLoginAt = new Date();
  this.markAsUpdated();
  
  // Phát sinh event
  this.addDomainEvent(
    new UserLoggedInEvent(this.id, this._email.value, new Date())
  );
}
```

### 4. Repository Persists

```typescript
// Infrastructure Layer
async update(entity: User): Promise<User> {
  // Map Domain → Database
  const userEntity = await this.toEntity(entity);
  
  // Save to database
  await this.userRepository.save(userEntity);
  
  // Reload with relations
  const reloaded = await this.findById(entity.id);
  return reloaded!;
}
```

---

## 🚀 Cách Thêm Domain Mới

### Bước 1: Tạo Domain Layer

```typescript
// 1.1. Tạo Value Objects
// domain/employee/value-objects/employee-code.value-object.ts
export class EmployeeCode extends ValueObject<{value: string}> {
  static create(code: string): EmployeeCode {
    // Validation
    if (!code.match(/^EMP-\d{6}$/)) {
      throw new InvalidValueObjectException('Invalid employee code format');
    }
    return new EmployeeCode({ value: code });
  }
}

// 1.2. Tạo Aggregate Root
// domain/employee/entities/employee.entity.ts
export class Employee extends AggregateRoot<number> {
  private _code: EmployeeCode;
  private _name: string;
  
  constructor(id: number, code: EmployeeCode, name: string) {
    super(id);
    this._code = code;
    this._name = name;
  }
  
  // Business methods
  changeCode(newCode: EmployeeCode): void {
    // Business rule
    this._code = newCode;
    this.markAsUpdated();
  }
}

// 1.3. Tạo Repository Interface
// domain/employee/repositories/employee.repository.interface.ts
export interface IEmployeeRepository extends IRepository<Employee> {
  findByCode(code: EmployeeCode): Promise<Employee | null>;
}

export const EMPLOYEE_REPOSITORY_TOKEN = Symbol('IEmployeeRepository');
```

### Bước 2: Tạo Application Layer

```typescript
// 2.1. Tạo DTO
// application/employee/dto/create-employee.dto.ts
export class CreateEmployeeDto {
  @IsString()
  code: string;
  
  @IsString()
  name: string;
}

// 2.2. Tạo Use Case
// application/employee/use-cases/create-employee.use-case.ts
@Injectable()
export class CreateEmployeeUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY_TOKEN)
    private readonly employeeRepository: IEmployeeRepository,
  ) {}

  async execute(dto: CreateEmployeeDto): Promise<EmployeeDto> {
    const code = EmployeeCode.create(dto.code);
    const employee = new Employee(0, code, dto.name);
    
    const saved = await this.employeeRepository.save(employee);
    return this.mapToDto(saved);
  }
}
```

### Bước 3: Tạo Infrastructure Layer

```typescript
// 3.1. Tạo Database Entity
// infrastructure/database/entities/employee.entity.ts
@Entity('employees')
export class EmployeeEntity {
  @PrimaryGeneratedColumn()
  id: number;
  
  @Column({ unique: true })
  code: string;
  
  @Column()
  name: string;
}

// 3.2. Tạo Repository Implementation
// infrastructure/employee/repositories/employee.repository.ts
@Injectable()
export class EmployeeRepository implements IEmployeeRepository {
  constructor(
    @InjectRepository(EmployeeEntity)
    private readonly employeeRepository: Repository<EmployeeEntity>,
  ) {}
  
  private toDomain(entity: EmployeeEntity): Employee {
    const code = EmployeeCode.create(entity.code);
    return new Employee(entity.id, code, entity.name);
  }
  
  async save(employee: Employee): Promise<Employee> {
    const entity = new EmployeeEntity();
    entity.id = employee.id;
    entity.code = employee.code.value;
    entity.name = employee.name;
    
    const saved = await this.employeeRepository.save(entity);
    return this.toDomain(saved);
  }
  
  async findByCode(code: EmployeeCode): Promise<Employee | null> {
    const entity = await this.employeeRepository.findOne({
      where: { code: code.value },
    });
    return entity ? this.toDomain(entity) : null;
  }
}
```

### Bước 4: Tạo Presentation Layer

```typescript
// 4.1. Tạo Controller
// presentation/employee/controllers/employee.controller.ts
@Controller('employees')
export class EmployeeController {
  constructor(
    private readonly createEmployeeUseCase: CreateEmployeeUseCase,
  ) {}

  @Post()
  async create(@Body() dto: CreateEmployeeDto) {
    return this.createEmployeeUseCase.execute(dto);
  }
}

// 4.2. Tạo Module
// presentation/employee/employee.module.ts
@Module({
  imports: [TypeOrmModule.forFeature([EmployeeEntity])],
  controllers: [EmployeeController],
  providers: [
    CreateEmployeeUseCase,
    {
      provide: EMPLOYEE_REPOSITORY_TOKEN,
      useClass: EmployeeRepository,
    },
  ],
})
export class EmployeeModule {}
```

---

## ✅ Best Practices

### 1. Domain Layer

- ✅ **Business logic** luôn nằm trong domain layer
- ✅ **Value Objects** cho các giá trị cần validation
- ✅ **Aggregate Root** quản lý consistency
- ✅ **Domain Events** cho các thay đổi quan trọng
- ❌ Không có dependency vào infrastructure hoặc framework

### 2. Application Layer

- ✅ **Use Cases** là single responsibility
- ✅ **Orchestrate**, không implement business logic
- ✅ **Handle transactions** và error handling
- ❌ Không chứa business rules

### 3. Infrastructure Layer

- ✅ **Map** giữa Domain và Database entities
- ✅ **Implement** repository interfaces
- ✅ **Handle** technical details (database, external APIs)
- ❌ Không expose database entities ra ngoài

### 4. Presentation Layer

- ✅ **Thin controllers** - chỉ delegate
- ✅ **Validation** bằng class-validator
- ✅ **Error handling** và HTTP status codes
- ❌ Không có business logic

### 5. Dependency Injection

- ✅ **Inject interfaces**, không phải implementations
- ✅ **Use tokens** cho DI
- ✅ **Wire in modules**

---

## 🔍 Ví Dụ: Authentication Domain

### Domain Layer Components

```
domain/authentication/
├── entities/
│   ├── user.entity.ts              # User Aggregate Root
│   └── role.domain-entity.ts       # Role Domain Entity
├── value-objects/
│   ├── email.value-object.ts       # Email VO với validation
│   ├── password.value-object.ts    # Password VO với hashing
│   └── user-role.value-object.ts   # UserRole VO với permissions
├── repositories/
│   ├── user.repository.interface.ts    # IUserRepository
│   └── role.repository.interface.ts    # IRoleRepository
├── factories/
│   └── user-role.factory.ts        # Factory để tạo UserRole
└── events/
    └── user-logged-in.event.ts     # Domain Event
```

### Flow Example: User Login

```
1. HTTP POST /auth/login
   ↓
2. AuthController.login(loginDto)
   ↓
3. LoginUseCase.execute(loginDto)
   ├─ Email.create(loginDto.email)  [Domain]
   ├─ userRepository.findByEmail()  [Infrastructure]
   ├─ user.isActive()                [Domain Business Logic]
   ├─ user.password.compare()       [Domain Business Logic]
   ├─ user.login()                   [Domain - phát sinh event]
   └─ userRepository.update(user)  [Infrastructure]
   ↓
4. Return LoginResponseDto
```

---

## 📖 Giải Thích Thuật Ngữ DDD

### 🔤 Glossary - Từ Điển Thuật Ngữ

#### Aggregate (Tập Hợp)
**Định nghĩa**: Một cluster của các entities và value objects được coi như một đơn vị duy nhất để đảm bảo tính nhất quán dữ liệu.

**Ví dụ đời thường**: 
- Một đơn hàng (Order) và các sản phẩm trong đơn (OrderItems) tạo thành một Aggregate
- Khi xóa đơn hàng, tất cả OrderItems cũng bị xóa

**Trong code**:
```typescript
// User Aggregate bao gồm:
User (Aggregate Root)
├── Email (Value Object)
├── Password (Value Object)
└── UserRole (Value Object)
```

---

#### Aggregate Root (Gốc Tập Hợp)
**Định nghĩa**: Entity chính của một Aggregate, là entry point duy nhất để truy cập vào aggregate.

**Đặc điểm**:
- Có unique identity (ID)
- Quản lý các entities con trong aggregate
- Đảm bảo business rules được tuân thủ
- Chỉ có Aggregate Root được reference từ bên ngoài

**Ví dụ**: `User` là Aggregate Root, các Value Objects như `Email`, `Password` không thể truy cập trực tiếp từ bên ngoài.

**Tại sao cần**: Đảm bảo tính nhất quán - mọi thay đổi phải đi qua Aggregate Root.

---

#### Value Object (Đối Tượng Giá Trị)
**Định nghĩa**: Một object immutable (không thể thay đổi) được so sánh bằng giá trị, không có identity.

**Đặc điểm**:
- ✅ Immutable (không thể thay đổi sau khi tạo)
- ✅ So sánh bằng value, không phải ID
- ✅ Không có ID riêng
- ✅ Tự validate khi tạo

**Ví dụ đời thường**:
- Số tiền 100.000 VNĐ là một Value Object
- Nếu bạn có 2 tờ 100.000 VNĐ, chúng có giá trị bằng nhau
- Bạn không thể thay đổi giá trị của tờ tiền

**Trong code**:
```typescript
const email1 = Email.create('user@example.com');
const email2 = Email.create('user@example.com');
email1.equals(email2); // true - so sánh bằng value
```

**Khi nào dùng**:
- Khi cần validation (Email, Phone, Money)
- Khi giá trị có ý nghĩa business
- Khi muốn đảm bảo immutability

---

#### Entity (Thực Thể)
**Định nghĩa**: Một object có unique identity và có thể thay đổi theo thời gian.

**Đặc điểm**:
- ✅ Có unique ID
- ✅ Có thể thay đổi (mutable)
- ✅ So sánh bằng ID, không phải value
- ✅ Có lifecycle (sinh ra, thay đổi, xóa)

**Ví dụ đời thường**:
- Một người (Person) là Entity - có ID (CMND), có thể thay đổi tên, địa chỉ
- Hai người khác nhau dù có cùng tên vẫn là 2 entities khác nhau

**Trong code**:
```typescript
const user1 = new User(1, email, password, 'John');
const user2 = new User(2, email, password, 'John');
user1.equals(user2); // false - khác ID
```

**Khác với Value Object**:
- Entity có ID, Value Object không có
- Entity có thể thay đổi, Value Object immutable
- Entity so sánh bằng ID, Value Object so sánh bằng value

---

#### Domain (Lĩnh Vực)
**Định nghĩa**: Lĩnh vực nghiệp vụ mà hệ thống đang giải quyết.

**Ví dụ**:
- **E-commerce Domain**: Bán hàng, đơn hàng, sản phẩm
- **Banking Domain**: Tài khoản, giao dịch, lãi suất
- **CRM Domain**: Khách hàng, bán hàng, marketing

**Trong project**: Authentication Domain - xử lý đăng nhập, phân quyền, xác thực.

---

#### Bounded Context (Ngữ Cảnh Giới Hạn)
**Định nghĩa**: Một ranh giới rõ ràng trong đó một domain model cụ thể được định nghĩa và áp dụng.

**Ví dụ đời thường**:
- Trong context "Bán hàng", "Customer" có nghĩa là người mua
- Trong context "Vận chuyển", "Customer" có nghĩa là địa chỉ giao hàng
- Cùng một từ nhưng ý nghĩa khác nhau trong các context khác nhau

**Trong project**:
- `authentication` context: User, Role, Permission
- `employee` context (sẽ có): Employee, Department, Position
- `customer` context (sẽ có): Customer, Order, Product

**Tại sao cần**: Tránh confusion, mỗi context có model riêng phù hợp với mục đích.

---

#### Repository (Kho Lưu Trữ)
**Định nghĩa**: Một pattern để abstract data access, cho phép Domain Layer không phụ thuộc vào database.

**Mục đích**:
- Ẩn chi tiết về cách lưu trữ dữ liệu
- Cung cấp interface đơn giản để truy cập domain entities
- Dễ test (có thể mock repository)

**Ví dụ đời thường**:
- Thư viện có catalog (repository) - bạn không cần biết sách ở đâu, chỉ cần hỏi catalog
- Catalog trả về sách, không quan tâm sách được lưu ở tầng nào

**Trong code**:
```typescript
// Interface (Domain Layer)
interface IUserRepository {
  findByEmail(email: Email): Promise<User | null>;
}

// Implementation (Infrastructure Layer)
class UserRepository implements IUserRepository {
  // Sử dụng TypeORM, MongoDB, hoặc bất kỳ database nào
  async findByEmail(email: Email): Promise<User | null> {
    // Database logic
  }
}
```

---

#### Domain Event (Sự Kiện Miền)
**Định nghĩa**: Một sự kiện quan trọng xảy ra trong domain, được phát sinh bởi Aggregate Root.

**Mục đích**:
- Thông báo cho các phần khác của hệ thống về thay đổi
- Decouple các bounded contexts
- Enable event-driven architecture

**Ví dụ đời thường**:
- Khi bạn đặt hàng → phát sinh event "OrderPlaced"
- Event này trigger: gửi email, cập nhật inventory, tạo invoice

**Trong code**:
```typescript
// User login → phát sinh event
user.login(); // Bên trong:
this.addDomainEvent(new UserLoggedInEvent(userId, email, time));

// Event handler (Application Layer) có thể:
// - Gửi email thông báo
// - Cập nhật analytics
// - Log security event
```

---

#### Use Case (Trường Hợp Sử Dụng)
**Định nghĩa**: Một hành động cụ thể mà user muốn thực hiện với hệ thống.

**Đặc điểm**:
- Một use case = một class
- Orchestrate domain objects
- Không chứa business logic (business logic ở Domain)

**Ví dụ**:
- `LoginUseCase`: User muốn đăng nhập
- `CreateOrderUseCase`: User muốn tạo đơn hàng
- `ChangePasswordUseCase`: User muốn đổi mật khẩu

**Flow**:
```
1. Nhận input (DTO)
2. Convert DTO → Domain objects
3. Load domain entities từ repository
4. Gọi domain methods (business logic)
5. Lưu thay đổi
6. Convert Domain → DTO và return
```

---

#### DTO (Data Transfer Object)
**Định nghĩa**: Object chỉ chứa data, không có business logic, dùng để transfer data giữa các layers.

**Mục đích**:
- Transfer data qua network (HTTP)
- Tách biệt internal domain model với external API
- Validation input/output

**Ví dụ**:
```typescript
// DTO cho API request
class LoginDto {
  email: string;
  password: string;
}

// Domain Entity (không expose ra ngoài)
class User {
  private _email: Email;      // Value Object
  private _password: Password; // Value Object
  // ... business methods
}
```

**Khác với Domain Entity**:
- DTO: Chỉ data, không có logic, dùng cho API
- Domain Entity: Có business logic, không expose ra ngoài

---

#### Factory (Nhà Máy)
**Định nghĩa**: Một pattern để tạo ra các objects phức tạp, đảm bảo tính hợp lệ.

**Mục đích**:
- Encapsulate logic tạo object phức tạp
- Đảm bảo object được tạo đúng cách
- Có thể validate và set default values

**Ví dụ**:
```typescript
// Thay vì:
const role = new UserRole(...); // Phức tạp, dễ sai

// Dùng Factory:
const role = UserRoleFactory.fromRoleDomain(roleDomain); // Đơn giản, an toàn
```

---

#### Domain Service (Dịch Vụ Miền)
**Định nghĩa**: Business logic không thuộc về một entity cụ thể, nhưng vẫn là domain logic.

**Khi nào dùng**:
- Logic liên quan đến nhiều entities
- Logic không tự nhiên thuộc về một entity
- Logic cần access nhiều repositories

**Ví dụ**:
```typescript
// Domain Service: Kiểm tra email có unique không
class EmailUniquenessService {
  async isEmailUnique(email: Email): Promise<boolean> {
    // Cần access repository, không thuộc về User entity
  }
}
```

**Khác với Application Service**:
- Domain Service: Chứa business logic
- Application Service: Orchestrate, không có business logic

---

#### Application Service (Dịch Vụ Ứng Dụng)
**Định nghĩa**: Service ở application level, orchestrate domain objects để thực hiện use cases.

**Đặc điểm**:
- Không chứa business logic
- Coordinate domain objects
- Handle transactions
- Map DTOs

**Ví dụ**:
```typescript
class RoleService {
  async getRoleByName(name: string): Promise<RoleDomain> {
    // Orchestrate: gọi repository, xử lý error
    const role = await this.roleRepository.findByName(name);
    if (!role) throw new NotFoundException();
    return role; // Delegate business logic cho domain
  }
}
```

---

#### Ubiquitous Language (Ngôn Ngữ Phổ Biến)
**Định nghĩa**: Ngôn ngữ chung được sử dụng bởi developers và domain experts.

**Mục đích**:
- Tránh confusion giữa technical terms và business terms
- Code và documentation sử dụng cùng ngôn ngữ với business
- Dễ giao tiếp giữa team

**Ví dụ**:
- ❌ Bad: `UserAccount`, `AuthToken`, `SessionData`
- ✅ Good: `User`, `Login`, `Session` (theo business language)

---

#### Consistency Boundary (Ranh Giới Nhất Quán)
**Định nghĩa**: Phạm vi mà một Aggregate đảm bảo tính nhất quán dữ liệu.

**Giải thích**:
- Mọi thay đổi trong một Aggregate phải nhất quán
- Không cần transaction giữa các Aggregates khác nhau
- Aggregate Root đảm bảo consistency

**Ví dụ**:
```
User Aggregate:
- User.email và User.password phải nhất quán
- Khi thay đổi email, phải validate và update các phần liên quan

Không cần consistency giữa:
- User Aggregate và Order Aggregate (khác aggregates)
```

---

#### Mapping (Ánh Xạ)
**Định nghĩa**: Chuyển đổi giữa các representations khác nhau của cùng một data.

**Trong DDD**:
- Domain Entity ↔ Database Entity
- Domain Entity ↔ DTO
- Value Object ↔ Database Column

**Ví dụ**:
```typescript
// Mapping trong Repository
private toDomain(userEntity: UserEntity): User {
  // Database Entity → Domain Entity
  const email = Email.create(userEntity.email);
  return new User(userEntity.id, email, ...);
}

private toEntity(user: User): UserEntity {
  // Domain Entity → Database Entity
  const entity = new UserEntity();
  entity.email = user.email.value; // Extract value từ VO
  return entity;
}
```

---

#### Dependency Injection (Tiêm Phụ Thuộc)
**Định nghĩa**: Một pattern để inject dependencies thay vì tạo trực tiếp.

**Mục đích**:
- Loose coupling
- Dễ test (có thể mock)
- Dễ thay đổi implementation

**Ví dụ**:
```typescript
// ❌ Bad: Tạo trực tiếp
class LoginUseCase {
  private userRepository = new UserRepository(); // Hard dependency
}

// ✅ Good: Inject dependency
class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN)
    private userRepository: IUserRepository, // Interface, dễ mock
  ) {}
}
```

---

#### Immutable (Bất Biến)
**Định nghĩa**: Không thể thay đổi sau khi được tạo.

**Ví dụ**:
```typescript
const email = Email.create('user@example.com');
email.value = 'new@example.com'; // ❌ Không thể thay đổi

// Phải tạo mới:
const newEmail = Email.create('new@example.com'); // ✅
```

**Tại sao cần**:
- An toàn trong multi-threading
- Dễ debug (value không thay đổi bất ngờ)
- Đảm bảo tính nhất quán

---

#### Mutable (Có Thể Thay Đổi)
**Định nghĩa**: Có thể thay đổi sau khi được tạo.

**Ví dụ**:
```typescript
const user = new User(1, email, password, 'John');
user.updateProfile('John Doe'); // ✅ Có thể thay đổi
```

**Entities thường là mutable**, Value Objects thường là immutable.

---

#### Lifecycle (Vòng Đời)
**Định nghĩa**: Các giai đoạn tồn tại của một entity.

**Các giai đoạn**:
1. **Creation**: Tạo mới
2. **Modification**: Thay đổi
3. **Deletion**: Xóa

**Ví dụ**:
```
User Lifecycle:
1. Created: User được tạo với status ACTIVE
2. Modified: User thay đổi profile, password
3. Deactivated: User bị deactivate
4. Deleted: User bị xóa (soft delete hoặc hard delete)
```

---

#### Transaction (Giao Dịch)
**Định nghĩa**: Một đơn vị công việc phải hoàn thành toàn bộ hoặc không làm gì cả (all or nothing).

**Ví dụ**:
```typescript
// Transaction: Tạo user và gửi email
// Nếu gửi email fail → rollback, không tạo user
await transaction(async () => {
  const user = await userRepository.save(newUser);
  await emailService.sendWelcomeEmail(user);
});
```

**Trong DDD**:
- Một transaction thường chỉ chứa một Aggregate
- Không cần transaction giữa các Aggregates khác nhau

---

## 📚 Tài Liệu Tham Khảo

- [Domain-Driven Design - Eric Evans](https://www.domainlanguage.com/ddd/)
- [Implementing Domain-Driven Design - Vaughn Vernon](https://vaughnvernon.com/implementing-domain-driven-design/)
- [DDD Quickly - InfoQ](https://www.infoq.com/minibooks/domain-driven-design-quickly/)

---

## 🎓 Tóm Tắt

**DDD Architecture** giúp:
1. ✅ **Tách biệt** business logic khỏi technical details
2. ✅ **Dễ test** - domain logic không phụ thuộc vào database
3. ✅ **Dễ maintain** - thay đổi database không ảnh hưởng domain
4. ✅ **Rich domain model** - business logic rõ ràng và dễ hiểu
5. ✅ **Scalable** - dễ thêm features mới

**Nhớ**: Domain Layer là trái tim của hệ thống, không được phụ thuộc vào bất kỳ layer nào!
