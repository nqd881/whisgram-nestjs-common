import { UnitOfWorkContext } from "./context";
import { IUnitOfWork, IUnitOfWorkOperation } from "./interfaces";

export abstract class UnitOfWork implements IUnitOfWork {
  constructor(protected context: UnitOfWorkContext) {}

  abstract start(): Promise<any>;
  abstract commit(): Promise<any>;
  abstract rollback(): Promise<any>;

  execute<TResult>(operation: IUnitOfWorkOperation<TResult>): Promise<TResult> {
    return this.context.run(this, operation);
  }
}
