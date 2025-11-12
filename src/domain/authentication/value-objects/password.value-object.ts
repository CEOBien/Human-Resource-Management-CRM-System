import { ValueObject } from '../../../shared/domain/value-object';
import { InvalidValueObjectException } from '../../../shared/exceptions';
import { validatePasswordStrength, validateNonEmpty } from '../../../shared/validation';

interface PasswordProps {
  hashedValue: string;
}

/**
 * Password Value Object
 * Stores hashed password, never stores plain text
 */
export class Password extends ValueObject<PasswordProps> {
  private constructor(props: PasswordProps) {
    super(props);
  }

  static create(hashedPassword: string): Password {
    // Validate hash is not empty
    validateNonEmpty(hashedPassword, 'Password hash');
    return new Password({ hashedValue: hashedPassword });
  }

  static fromHash(hashedPassword: string): Password {
    return this.create(hashedPassword);
  }

  static createFromPlainText(plainPassword: string): Password {
    // Use shared validation helper - single source of truth
    validatePasswordStrength(plainPassword);

    // In real implementation, hash the password here using bcrypt
    // For now, we'll just create with a placeholder
    const hashedValue = this.hashPassword(plainPassword);
    return new Password({ hashedValue });
  }

  private static hashPassword(plainPassword: string): string {
    // TODO: Implement actual bcrypt hashing
    // return bcrypt.hashSync(plainPassword, 10);
    return `hashed_${plainPassword}`; // Placeholder
  }

  get hashedValue(): string {
    return this.props.hashedValue;
  }

  get hash(): string {
    return this.props.hashedValue;
  }

  compare(plainPassword: string): boolean {
    // TODO: Implement actual bcrypt comparison
    // return bcrypt.compareSync(plainPassword, this.props.hashedValue);
    return this.props.hashedValue === `hashed_${plainPassword}`; // Placeholder
  }
}

