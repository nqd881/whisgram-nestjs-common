import { Inject, Injectable } from "@nestjs/common";
import {
  IEvent,
  IEventDeserializer,
  IEventSerializer,
  IEventStore,
} from "./interfaces";
import { IEventRepo } from "./interfaces/event-repo.interface";
import { Tokens } from "./tokens";

@Injectable()
export class EventStore<E extends IEvent = IEvent, SE extends any = any>
  implements IEventStore<E, SE>
{
  private _events: E[] = [];

  constructor(
    @Inject(Tokens.REPO)
    private eventRepo: IEventRepo<SE>,
    @Inject(Tokens.SERIALIZER)
    private eventSerializer: IEventSerializer<E, SE>,
    @Inject(Tokens.DESERIALIZER)
    private eventDeserializer: IEventDeserializer<E, SE>
  ) {}

  serializeEvent(event: E) {
    return this.eventSerializer.serialize(event);
  }

  deserializeEvent(serializedEvent: SE) {
    return this.eventDeserializer.deserialize(serializedEvent);
  }

  append(event: E) {
    this._events.push(event);
  }

  async store() {
    return this.eventRepo
      .save(this._events.map((event) => this.serializeEvent(event)))
      .then(() => this.clearEvents());
  }

  clearEvents() {
    this._events = [];
  }
}
