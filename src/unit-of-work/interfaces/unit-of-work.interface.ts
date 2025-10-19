export interface IUnitOfWorkOperation<TResult = any> {
  (): Promise<TResult>;
}

export interface IUnitOfWork {
  start(): Promise<any>;
  execute<TResult>(operation: IUnitOfWorkOperation<TResult>): Promise<TResult>;
  commit(): Promise<any>;
  rollback(): Promise<any>;
}
