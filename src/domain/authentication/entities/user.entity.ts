import { AggregateRoot } from '../../../shared/domain/aggregate-root';
import { BusinessRuleViolationException } from '../../../shared/exceptions';
import { UserLoggedInEvent } from '../events/user-logged-in.event';
import { Email } from '../value-objects/email.value-object';
import { Password } from '../value-objects/password.value-object';
import { UserRole } from '../value-objects/user-role.value-object';

/**
 * User Entity - Aggregate Root
 * Represents a user in the authentication domain
 */
export class User extends AggregateRoot<number> {
  private _email: Email;
  private _password: Password;
  private _fullName: string;
  private _phone?: string;
  private _avatar?: string;
  private _role: UserRole;
  private _status: UserStatus;
  private _lastLoginAt?: Date;
  private _isEmailVerified: boolean;
  private _twoFactorEnabled: boolean;

  constructor(
    id: number,
    email: Email,
    password: Password,
    fullName: string,
    role: UserRole,
    status: UserStatus = UserStatus.ACTIVE,
    createdAt?: Date,
    updatedAt?: Date,
  ) {
    super(id, createdAt, updatedAt);
    this._email = email;
    this._password = password;
    this._fullName = fullName;
    this._role = role;
    this._status = status;
    this._isEmailVerified = false;
    this._twoFactorEnabled = false;
  }

  // Getters
  get email(): Email {
    return this._email;
  }

  get password(): Password {
    return this._password;
  }

  get fullName(): string {
    return this._fullName;
  }

  get phone(): string | undefined {
    return this._phone;
  }

  get avatar(): string | undefined {
    return this._avatar;
  }

  get role(): UserRole {
    return this._role;
  }

  get status(): UserStatus {
    return this._status;
  }

  get lastLoginAt(): Date | undefined {
    return this._lastLoginAt;
  }

  get isEmailVerified(): boolean {
    return this._isEmailVerified;
  }

  get twoFactorEnabled(): boolean {
    return this._twoFactorEnabled;
  }

  // Business methods
  login(): void {
    if (this._status !== UserStatus.ACTIVE) {
      throw new BusinessRuleViolationException('User account is not active');
    }

    this._lastLoginAt = new Date();
    this.markAsUpdated();
    this.addDomainEvent(new UserLoggedInEvent(this.id, this._email.value, new Date()));
  }

  updatePassword(newPassword: Password): void {
    this._password = newPassword;
    this.markAsUpdated();
  }

  updateProfile(fullName: string, phone?: string, avatar?: string): void {
    this._fullName = fullName;
    this._phone = phone;
    this._avatar = avatar;
    this.markAsUpdated();
  }

  changeRole(newRole: UserRole): void {
    this._role = newRole;
    this.markAsUpdated();
  }

  activate(): void {
    this._status = UserStatus.ACTIVE;
    this.markAsUpdated();
  }

  deactivate(): void {
    this._status = UserStatus.INACTIVE;
    this.markAsUpdated();
  }

  verifyEmail(): void {
    this._isEmailVerified = true;
    this.markAsUpdated();
  }

  enableTwoFactor(): void {
    this._twoFactorEnabled = true;
    this.markAsUpdated();
  }

  disableTwoFactor(): void {
    this._twoFactorEnabled = false;
    this.markAsUpdated();
  }

  isActive(): boolean {
    return this._status === UserStatus.ACTIVE;
  }

  canAccess(requiredRole: UserRole): boolean {
    return this._role.hasPermission(requiredRole);
  }

  // Public methods for repository to reconstruct entity from database
  // These methods don't trigger domain events as they're used for hydration
  // Note: These are intentionally public to allow repository layer to hydrate entities
  hydratePhone(phone: string | undefined): void {
    this._phone = phone;
  }

  hydrateAvatar(avatar: string | undefined): void {
    this._avatar = avatar;
  }

  hydrateLastLoginAt(lastLoginAt: Date | undefined): void {
    this._lastLoginAt = lastLoginAt;
  }

  hydrateEmailVerified(isEmailVerified: boolean): void {
    this._isEmailVerified = isEmailVerified;
  }

  hydrateTwoFactorEnabled(twoFactorEnabled: boolean): void {
    this._twoFactorEnabled = twoFactorEnabled;
  }
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  LOCKED = 'locked',
  SUSPENDED = 'suspended',
}

