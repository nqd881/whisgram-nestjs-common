import { AnyEvent, Domain, EventClass } from "ddd-node";
import { InjectDomain } from "../domain";
import { IEventDeserializer } from "../event-store";
import { SerializedDomainEvent } from "./types";

export class DomainEventDeserializer
  implements IEventDeserializer<AnyEvent, SerializedDomainEvent>
{
  constructor(@InjectDomain public readonly domain: Domain) {}

  async deserialize(serializedEvent: SerializedDomainEvent) {
    const EventModel = this.domain.modelRegistry.getModelByModelId(
      serializedEvent.modelId
    ) as EventClass;

    if (!EventModel) throw new Error("Event model not found");

    const [aggregateId, aggregateVersion] = [
      ...serializedEvent.source.matchAll(/\[(.*?)\]/g),
    ].map((match) => match[1]);

    const correlationIds = Object.fromEntries(
      [...serializedEvent.correlationIds.matchAll(/(.*?):(.*?)(;|$)/g)].map(
        (match) => {
          const [key, value] = match[0].slice(0, -1).split(":");

          return [key, value];
        }
      )
    );

    return EventModel.build(JSON.parse(serializedEvent.payload), {
      id: serializedEvent.id,
      source: {
        aggregateId,
        aggregateVersion: Number(aggregateVersion),
      },
      timestamp: new Date(serializedEvent.occurredOn).getTime(),
      correlationIds,
      causationId: serializedEvent.causationId,
    });
  }
}
