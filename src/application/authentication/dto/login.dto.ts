import { IsEmail, IsNotEmpty, IsString, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EMAIL_VALIDATION, PASSWORD_VALIDATION } from '../../../shared/validation';

/**
 * Login DTO
 * Validation ở Presentation/Application layer - bảo vệ API
 * 
 * Note: DTO validation uses class-validator decorators for API protection.
 * Domain validation (Value Objects) uses shared validation helpers for business rules.
 * Both use the same constants from shared/validation for consistency.
 */
export class LoginDto {
  @ApiProperty({
    description: 'Email đăng nhập',
    example: 'user@example.com',
    type: String,
  })
  @IsEmail({}, { message: EMAIL_VALIDATION.messages.invalid })
  @IsNotEmpty({ message: EMAIL_VALIDATION.messages.required })
  email: string;

  @ApiProperty({
    description: 'Mật khẩu',
    example: 'password123',
    type: String,
    minLength: 6,
  })
  @IsString({ message: 'Mật khẩu phải là chuỗi' })
  @IsNotEmpty({ message: PASSWORD_VALIDATION.messages.required })
  password: string;

  @ApiPropertyOptional({
    description: 'Ghi nhớ đăng nhập',
    example: false,
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean({ message: 'rememberMe phải là boolean' })
  rememberMe?: boolean;
}

export class LoginResponseDto {
  @ApiProperty({
    description: 'JWT access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  token: string;

  @ApiProperty({
    description: 'JWT refresh token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  refreshToken: string;

  @ApiProperty({
    description: 'Thông tin người dùng',
    example: {
      id: 1,
      email: 'user@example.com',
      fullName: 'Nguyễn Văn A',
      role: 'employee',
      avatar: 'https://example.com/avatar.jpg',
    },
  })
  user: {
    id: number;
    email: string;
    fullName: string;
    role: string;
    avatar?: string;
  };

  @ApiProperty({
    description: 'Thời gian hết hạn token (giây)',
    example: 3600,
  })
  expiresIn: number;
}

