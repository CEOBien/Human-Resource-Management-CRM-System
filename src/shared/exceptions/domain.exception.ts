/**
 * Base Domain Exception
 */
export abstract class DomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Entity Not Found Exception
 */
export class EntityNotFoundException extends DomainException {
  constructor(entityName: string, id: string | number) {
    super(`${entityName} with id ${id} not found`);
  }
}

/**
 * Business Rule Violation Exception
 */
export class BusinessRuleViolationException extends DomainException {
  constructor(message: string) {
    super(message);
  }
}

/**
 * Invalid Value Object Exception
 */
export class InvalidValueObjectException extends DomainException {
  constructor(message: string) {
    super(message);
  }
}

