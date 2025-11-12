import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { User } from '../../../domain/authentication/entities/user.entity';
import { Email } from '../../../domain/authentication/value-objects/email.value-object';
import { IUserRepository, USER_REPOSITORY_TOKEN } from '../../../domain/authentication/repositories/user.repository.interface';
import { LoginDto, LoginResponseDto } from '../dto/login.dto';
import { TOKEN_EXPIRATION, AUTH_ERROR_MESSAGES } from '../../../shared/constants';

/**
 * Login Use Case
 * Application service for user authentication
 */
@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(loginDto: LoginDto): Promise<LoginResponseDto> {
    const email = Email.create(loginDto.email);
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException(AUTH_ERROR_MESSAGES.INVALID_CREDENTIALS);
    }

    if (!user.isActive()) {
      throw new UnauthorizedException(AUTH_ERROR_MESSAGES.USER_NOT_ACTIVE);
    }

    if (!user.password.compare(loginDto.password)) {
      throw new UnauthorizedException(AUTH_ERROR_MESSAGES.INVALID_CREDENTIALS);
    }

    user.login();
    await this.userRepository.update(user);

    const token = this.generateToken(user);
    const refreshToken = this.generateRefreshToken(user);
    const expiresIn = loginDto.rememberMe
      ? TOKEN_EXPIRATION.REMEMBER_ME
      : TOKEN_EXPIRATION.DEFAULT;

    return {
      token,
      refreshToken,
      user: this.mapUserToDto(user),
      expiresIn,
    };
  }

  private mapUserToDto(user: User): LoginResponseDto['user'] {
    return {
      id: user.id,
      email: user.email.value,
      fullName: user.fullName,
      role: user.role.value,
      avatar: user.avatar,
    };
  }

  private generateToken(user: User): string {
    // TODO: Implement JWT token generation
    return `token_${user.id}_${Date.now()}`;
  }

  private generateRefreshToken(user: User): string {
    // TODO: Implement refresh token generation
    return `refresh_${user.id}_${Date.now()}`;
  }
}

