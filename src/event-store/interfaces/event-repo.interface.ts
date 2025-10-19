export interface IEventRepo<T extends any = any> {
  save(events: T | T[]): Promise<any>;
}
