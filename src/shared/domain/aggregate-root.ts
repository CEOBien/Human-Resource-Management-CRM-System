import { BaseEntity } from './base.entity';
import { DomainEvent } from './domain-event';

/**
 * Aggregate Root
 * The root entity of an aggregate that maintains consistency boundaries
 */
export abstract class AggregateRoot<T = any> extends BaseEntity<T> {
  private _domainEvents: DomainEvent[] = [];

  protected addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }

  protected removeDomainEvent(event: DomainEvent): void {
    const index = this._domainEvents.indexOf(event);
    if (index > -1) {
      this._domainEvents.splice(index, 1);
    }
  }

  protected clearDomainEvents(): void {
    this._domainEvents = [];
  }

  get domainEvents(): DomainEvent[] {
    return this._domainEvents;
  }

  markEventsAsCommitted(): void {
    this.clearDomainEvents();
  }
}

