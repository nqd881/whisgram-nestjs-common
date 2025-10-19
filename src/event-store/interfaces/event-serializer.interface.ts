import { IEvent } from "./event.interface";

export interface IEventSerializer<
  E extends IEvent = IEvent,
  SE extends any = any
> {
  serialize(event: E): SE;
}
