import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { LoginUseCase } from '../../../application/authentication/use-cases/login.use-case';
import { LoginDto, LoginResponseDto } from '../../../application/authentication/dto/login.dto';

/**
 * Authentication Controller
 * Presentation layer - handles HTTP requests
 */
@ApiTags('authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly loginUseCase: LoginUseCase) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Đăng nhập',
    description: 'Xác thực người dùng và trả về JWT token'
  })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Đăng nhập thành công',
    type: LoginResponseDto 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Email hoặc mật khẩu không đúng' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Dữ liệu đầu vào không hợp lệ' 
  })
  async login(@Body() loginDto: LoginDto): Promise<LoginResponseDto> {
    return this.loginUseCase.execute(loginDto);
  }
}

