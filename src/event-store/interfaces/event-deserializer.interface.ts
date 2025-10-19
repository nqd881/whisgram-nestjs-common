import { IEvent } from "./event.interface";

export interface IEventDeserializer<
  E extends IEvent = IEvent,
  SE extends any = any
> {
  deserialize(serializedEvent: SE): E | Promise<E>;
}
