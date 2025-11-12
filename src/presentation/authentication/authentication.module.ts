import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './controllers/auth.controller';
import { LoginUseCase } from '../../application/authentication/use-cases/login.use-case';
import { UserRepository } from '../../infrastructure/authentication/repositories/user.repository';
import { RoleRepository } from '../../infrastructure/authentication/repositories/role.repository';
import { RoleService } from '../../application/authentication/services/role.service';
import { USER_REPOSITORY_TOKEN } from '../../domain/authentication/repositories/user.repository.interface';
import { ROLE_REPOSITORY_TOKEN } from '../../domain/authentication/repositories/role.repository.interface';
import { UserEntity } from '../../infrastructure/database/entities/user.entity';
import { Role } from '../../infrastructure/database/entities/role.entity';
import { Permission } from '../../infrastructure/database/entities/permission.entity';

/**
 * Authentication Module
 * Wires up all layers for authentication domain
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity, Role, Permission]),
  ],
  controllers: [AuthController],
  providers: [
    LoginUseCase,
    RoleService,
    {
      provide: USER_REPOSITORY_TOKEN,
      useClass: UserRepository,
    },
    {
      provide: ROLE_REPOSITORY_TOKEN,
      useClass: RoleRepository,
    },
  ],
  exports: [LoginUseCase, RoleService],
})
export class AuthenticationModule {}

