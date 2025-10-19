import { Injectable } from "@nestjs/common";
import { AnyEvent, Domain, EventClass } from "ddd-node";
import { InjectDomain } from "../domain";
import { IEventSerializer } from "../event-store";
import { SerializedDomainEvent } from "./types";

@Injectable()
export class DomainEventSerializer
  implements IEventSerializer<AnyEvent, SerializedDomainEvent>
{
  constructor(@InjectDomain public readonly domain: Domain) {}

  serialize(event: AnyEvent): SerializedDomainEvent {
    if (
      !this.domain.modelRegistry.hasRegisteredModel(
        event.constructor as EventClass
      )
    )
      throw new Error("Event model hasn't been registered");

    return {
      id: event.id(),
      modelId: event.modelDescriptor().modelId(),
      type: event.eventType(),
      occurredOn: new Date(event.timestamp()).getTime().toString(),
      source: Object.values(event.source())
        .map((value) => `[${value}]`)
        .join(""),
      correlationIds: Object.entries(event.correlationIds() ?? {})
        .map(([key, value]) => `${key}:${value}`)
        .join(";"),
      causationId: event.causationId() ?? "",
      payload: JSON.stringify(event.props()),
    };
  }
}
