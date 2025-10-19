import { IEvent } from "./event.interface";

export interface IEventStore<E extends IEvent = IEvent, SE extends any = any> {
  serializeEvent(event: E): SE;
  deserializeEvent(serializedEvent: SE): E | Promise<E>;
  append(event: E): void;
  store(): Promise<void>;
}
