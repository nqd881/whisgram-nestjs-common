import { Injectable } from "@nestjs/common";
import { UnitOfWorkContext } from "./context";
import { InjectUowContext } from "./decorators";
import { IUnitOfWork } from "./interfaces";

@Injectable()
export class UnitOfWorkService<T extends IUnitOfWork = IUnitOfWork> {
  constructor(
    @InjectUowContext
    private context: UnitOfWorkContext<T>
  ) {}

  current() {
    return this.context.getStore();
  }
}
