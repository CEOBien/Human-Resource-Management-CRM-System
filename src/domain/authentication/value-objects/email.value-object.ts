import { ValueObject } from '../../../shared/domain/value-object';
import { validateEmail } from '../../../shared/validation';

interface EmailProps {
  value: string;
}

/**
 * Email Value Object
 * Immutable and validated email address
 */
export class Email extends ValueObject<EmailProps> {
  private constructor(props: EmailProps) {
    super(props);
  }

  static create(email: string): Email {
    // Use shared validation helper - single source of truth
    const normalizedEmail = validateEmail(email);
    return new Email({ value: normalizedEmail });
  }

  get value(): string {
    return this.props.value;
  }

  get domain(): string {
    return this.props.value.split('@')[1];
  }

  get localPart(): string {
    return this.props.value.split('@')[0];
  }
}

