import { AnyEvent, IAggregateEventPublisher } from "ddd-node";
import { SavingOperation } from "./types";

export class DefaultDomainEventPublisher
  implements IAggregateEventPublisher<SavingOperation[]>
{
  publish(events: AnyEvent | AnyEvent[]): SavingOperation[] {
    return [];
  }
}
