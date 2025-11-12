# Validation Strategy

## Tổng quan

Validation được thực hiện ở **2 lớp** với mục đích khác nhau:

1. **DTO Layer** (Presentation/Application): Bảo vệ API, trả lỗi HTTP sớm
2. **Domain Layer** (Value Objects): Đảm bảo business rules, bảo vệ domain integrity

## Kiến trúc

```
┌─────────────────────────────────────────────────────────┐
│              Shared Validation Constants                 │
│  (validation.constants.ts)                              │
│  - Rules, messages, regex patterns                      │
│  - Single source of truth                               │
└─────────────────────────────────────────────────────────┘
           │                    │
           │                    │
    ┌──────▼──────┐      ┌───────▼────────┐
    │   DTOs      │      │ Value Objects  │
    │             │      │                │
    │ class-      │      │ domain-        │
    │ validator   │      │ validators     │
    │ decorators  │      │ helpers        │
    └─────────────┘      └────────────────┘
```

## Cách sử dụng

### 1. Validation Constants (Shared)

Tất cả validation rules, messages, và patterns được định nghĩa ở một nơi:

```typescript
// shared/validation/validation.constants.ts
export const EMAIL_VALIDATION = {
  regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  maxLength: 255,
  messages: {
    required: 'Email không được để trống',
    invalid: 'Email không hợp lệ',
    tooLong: 'Email không được vượt quá 255 ký tự',
  },
};
```

### 2. DTO Validation (API Layer)

Sử dụng class-validator decorators với shared constants:

```typescript
// application/dto/login.dto.ts
import { IsEmail, IsNotEmpty } from 'class-validator';
import { EMAIL_VALIDATION } from '../../../shared/validation';

export class LoginDto {
  @IsEmail({}, { message: EMAIL_VALIDATION.messages.invalid })
  @IsNotEmpty({ message: EMAIL_VALIDATION.messages.required })
  email: string;
}
```

**Lợi ích:**
- Trả lỗi HTTP 400 ngay lập tức
- Không cần vào domain logic
- Thông báo lỗi rõ ràng cho client

### 3. Domain Validation (Value Objects)

Sử dụng validation helpers với shared constants:

```typescript
// domain/value-objects/email.value-object.ts
import { validateEmail } from '../../../shared/validation';

export class Email extends ValueObject {
  static create(email: string): Email {
    // Use shared validation helper
    const normalizedEmail = validateEmail(email);
    return new Email({ value: normalizedEmail });
  }
}
```

**Lợi ích:**
- Độc lập với framework
- Đảm bảo business rules
- Normalize data (trim, lowercase, etc.)
- Có thể dùng ở CLI, background jobs, etc.

## Validation Helpers

### Domain Validators

Các helper functions cho domain layer (Value Objects):

- `validateEmail(email: string): string` - Validate và normalize email
- `validatePasswordStrength(plainPassword: string): void` - Validate password strength
- `validateNonEmpty(value: string, fieldName?: string): string` - Validate non-empty string

**Ví dụ:**

```typescript
import { validateEmail, validatePasswordStrength } from '../../../shared/validation';

// Trong Value Object
static create(email: string): Email {
  const normalizedEmail = validateEmail(email); // Throws InvalidValueObjectException nếu lỗi
  return new Email({ value: normalizedEmail });
}
```

## Best Practices

### ✅ Nên làm

1. **Luôn dùng shared constants** cho messages và rules
   ```typescript
   // ✅ ĐÚNG
   @IsEmail({}, { message: EMAIL_VALIDATION.messages.invalid })
   
   // ❌ SAI
   @IsEmail({}, { message: 'Email không hợp lệ' })
   ```

2. **Dùng validation helpers** trong Value Objects
   ```typescript
   // ✅ ĐÚNG
   const email = validateEmail(input);
   
   // ❌ SAI - Duplicate validation logic
   if (!email || !EMAIL_REGEX.test(email)) {
     throw new Error('Invalid email');
   }
   ```

3. **Cập nhật constants** khi thay đổi rules
   - Tất cả validation sẽ tự động cập nhật
   - Không cần sửa nhiều nơi

### ❌ Không nên làm

1. **Không duplicate validation logic**
   - Không copy-paste validation code
   - Luôn dùng shared constants/helpers

2. **Không dùng class-validator trong Value Objects**
   - Value Objects phải độc lập với framework
   - Dùng validation helpers thay vì decorators

3. **Không hardcode messages**
   - Luôn dùng constants từ `validation.constants.ts`

## Khi nào cần thay đổi validation?

### Thay đổi business rules

1. Cập nhật constants trong `validation.constants.ts`
2. Validation helpers tự động dùng rules mới
3. DTOs có thể cần cập nhật decorators nếu cần validation mới

**Ví dụ:** Thay đổi password min length từ 8 → 10:

```typescript
// 1. Cập nhật constant
export const PASSWORD_MIN_LENGTH = 10; // Thay đổi từ 8

// 2. Message tự động cập nhật
messages: {
  tooShort: `Mật khẩu phải có ít nhất ${PASSWORD_MIN_LENGTH} ký tự`, // Tự động thành 10
}

// 3. Value Object và DTO tự động dùng rule mới
```

## Luồng validation

```
1. Client gửi request
   ↓
2. ValidationPipe (NestJS) validate DTO
   → Dùng class-validator decorators
   → Messages từ EMAIL_VALIDATION.messages
   → Nếu lỗi: Trả HTTP 400 ngay
   ↓
3. LoginUseCase nhận DTO hợp lệ
   ↓
4. Email.create() - Domain validation
   → Dùng validateEmail() helper
   → Helper dùng EMAIL_VALIDATION constants
   → Normalize: trim, lowercase
   → Nếu lỗi: Throw InvalidValueObjectException
   → Nếu OK: Tạo Email value object
   ↓
5. Business logic tiếp tục...
```

## Tóm tắt

| Aspect | DTO | Value Object |
|--------|-----|--------------|
| **Tool** | class-validator decorators | Validation helpers |
| **Constants** | ✅ Dùng shared constants | ✅ Dùng shared constants |
| **Messages** | ✅ Từ EMAIL_VALIDATION.messages | ✅ Từ EMAIL_VALIDATION.messages |
| **Rules** | ✅ Từ validation.constants.ts | ✅ Từ validation.constants.ts |
| **Single Source of Truth** | ✅ Có | ✅ Có |

**Kết luận:** Validation được centralize ở `shared/validation`, cả DTO và Value Object đều dùng chung constants và helpers → Dễ maintain, không duplicate, dễ kiểm soát!

