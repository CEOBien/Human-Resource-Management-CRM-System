import { DomainEvent } from '../../../shared/domain/domain-event';

/**
 * User Logged In Domain Event
 */
export class UserLoggedInEvent extends DomainEvent {
  constructor(
    public readonly userId: number,
    public readonly email: string,
    public readonly loginTime: Date,
  ) {
    super();
  }
}

