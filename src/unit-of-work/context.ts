import { AsyncLocalStorage } from "async_hooks";
import { IUnitOfWork } from "./interfaces";

export class UnitOfWorkContext<
  T extends IUnitOfWork = IUnitOfWork
> extends AsyncLocalStorage<T> {}
